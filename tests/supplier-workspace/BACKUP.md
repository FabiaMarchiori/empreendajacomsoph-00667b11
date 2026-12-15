# Backup manual do EmpreendaJá com Soph

Este roteiro usa Supabase CLI, PostgreSQL, AWS CLI e GnuPG. É compatível com o plano Free. O backup é feito por leitura e a restauração é testada em uma instância Supabase local descartável. Use um computador de confiança e um volume local criptografado, fora do checkout e de pastas sincronizadas.

O procedimento cobre banco, permissões, funções, políticas e bytes dos objetos. Em 14/12/2026, a consulta ao catálogo encontrou 417 fornecedores e 834 referências de imagem. Havia 396 URLs distintas no bucket `supplier-images` e 296 URLs distintas no Imgur. A cópia do bucket sozinha deixa de fora as imagens externas.

## 1. Credenciais e inventário

1. No painel do projeto oficial, abra **Connect → Session pooler**. Copie a URI de sessão na porta 5432 e use a senha do banco. Se o computador tiver IPv6, a conexão direta também serve. Digite a URI somente no prompt abaixo. A senha com caracteres especiais deve estar codificada na URI.
2. No mesmo painel, abra **Storage → S3**. Copie o endpoint e a região exibidos. Use uma credencial S3 existente no seu cofre ou crie uma temporária nessa tela e revogue-a após validar a cópia. As chaves S3 têm alcance administrativo sobre o Storage. Insira as credenciais somente em `aws configure --profile soph-backup`.
3. Guarde no cofre as configurações necessárias para a recuperação, incluindo versões do PostgreSQL e extensões, configurações de Auth e URLs permitidas, cron, Edge Functions e nomes de secrets usados pela aplicação. Mantenha os valores dos secrets no cofre. Caso use Vault ou pgsodium, siga a seção de chave de criptografia da documentação oficial antes de considerar o backup recuperável. A chave fica separada do arquivo de backup.

[Autenticação S3](https://supabase.com/docs/guides/storage/s3/authentication) · [Backup e restauração do Supabase](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)

## 2. Banco e Storage

No Bash, entre em uma pasta nova no volume criptografado. Execute os comandos de leitura com uma conta administrativa autorizada. Se o catálogo ou o Storage mudar durante a coleta, reconcilie os objetos alterados e repita as verificações antes de aceitar a cópia.

```bash
set -euo pipefail
set +x
umask 077
mkdir -p banco storage externo
read -rsp 'URI do banco oficial (Connect, com senha): ' SRC_DB_URL
printf '\n'
read -rp 'Endpoint S3 do projeto oficial: ' SRC_S3
read -rp 'Região S3 do projeto oficial: ' SRC_REGION

supabase db dump --db-url "$SRC_DB_URL" -f banco/roles.sql --role-only
supabase db dump --db-url "$SRC_DB_URL" -f banco/schema.sql
supabase db dump --db-url "$SRC_DB_URL" -f banco/data.sql --data-only --use-copy \
  -x 'storage.buckets_vectors' -x 'storage.vector_indexes'
pg_dump --dbname="$SRC_DB_URL" --schema-only --schema=auth --schema=storage \
  --file=banco/auth-storage-referencia.sql

psql "$SRC_DB_URL" -X -v ON_ERROR_STOP=1 <<'SQL'
\copy (select * from storage.buckets order by id) to 'banco/buckets.csv' with csv header
\copy (select id from storage.buckets order by id) to 'banco/bucket-ids.txt'
\copy (select bucket_id,name,metadata,user_metadata from storage.objects order by bucket_id,name) to 'banco/storage-objetos.csv' with csv header
\copy (select id,codigo_fornecedor,logo_url,mockup_url from public.fornecedores order by id) to 'banco/catalogo-imagens.csv' with csv header
\copy (select distinct url from (select logo_url as url from public.fornecedores union all select mockup_url from public.fornecedores) i where url like 'https://i.imgur.com/%' order by url) to 'banco/imgur-urls.txt'
\copy (select count(*) total,md5(string_agg(md5(to_jsonb(f)::text),'' order by id)) fingerprint from public.fornecedores f) to 'banco/catalogo-controle.csv' with csv header
SQL

aws configure --profile soph-backup
aws configure set s3.addressing_style path --profile soph-backup
while IFS= read -r bucket; do
  aws --profile soph-backup --region "$SRC_REGION" --endpoint-url "$SRC_S3" \
    s3 sync "s3://$bucket/" "storage/$bucket/" --only-show-errors
done < banco/bucket-ids.txt
unset SRC_DB_URL
```

O `schema.sql` inclui os objetos da aplicação, como funções, grants, RLS e políticas em schemas não gerenciados. O arquivo `auth-storage-referencia.sql` serve para identificar as customizações nos schemas gerenciados. Use a seção **Schema changes to auth and storage** da documentação oficial para extrair o diff específico antes de restaurá-las. Evite reaplicar as definições padrão da plataforma em um destino que já as possui.

### Imagens externas do catálogo

Baixe as imagens externas a partir do inventário exportado. O exemplo usa somente os links HTTPS diretos do Imgur, sem seguir redirecionamentos. Qualquer URL rejeitada ou download com erro fica pendente para conferência. Guarde o mapa entre URL original e arquivo, pois a restauração do banco, sozinha, não garante que um link externo continue disponível.

```bash
printf 'arquivo\turl\n' > externo/mapa.tsv
while IFS= read -r url; do
  if [[ ! "$url" =~ ^https://i\.imgur\.com/[[:alnum:]]+\.(png|jpg|jpeg|webp)$ ]]; then
    printf 'URL fora do padrão direto. Confira o inventário.\n' >&2
    exit 1
  fi
  arquivo=${url##*/}
  curl --fail --silent --show-error --proto '=https' --max-time 60 \
    --output "externo/$arquivo" "$url"
  printf '%s\t%s\n' "$arquivo" "$url" >> externo/mapa.tsv
done < banco/imgur-urls.txt
```

Confira o total de referências do catálogo e compare as chaves e os tamanhos dos arquivos do Storage com `banco/storage-objetos.csv`. Para cada referência a `supplier-images`, confira que o objeto existe na cópia. Confira também todas as URLs externas no mapa. Arquivo ausente, resposta HTML no lugar de imagem ou divergência de tamanho exige nova verificação. Depois, registre os hashes e salve um pacote criptografado fora do Git:

```bash
find banco storage externo -type f -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS
tar -czf - banco storage externo SHA256SUMS | \
  gpg --symmetric --cipher-algo AES256 --output "../soph-backup-$(date +%F-%H%M).tar.gz.gpg"
```

Guarde o pacote no armazenamento privado autorizado e a senha em um cofre separado. Não compartilhe as exportações abertas. Elas podem conter dados e hashes de autenticação de assinantes.

## 3. Ensaio de restauração

1. Inicie uma instância local nova com `supabase start`, em um diretório descartável sem conexão com a produção. Obtenha a URI do banco e endpoints com `supabase status`. Mantenha a instância local, com e-mail, webhooks, funções agendadas e integrações externas desligados.
2. Em uma pasta privada, extraia com `gpg --decrypt /caminho/do/pacote.tar.gz.gpg | tar -xzf -` e verifique `sha256sum -c SHA256SUMS`. Confirme o destino local na URI antes de passar qualquer arquivo ao `psql`.
3. Restaure na ordem indicada no guia oficial, usando a URI **local**. Examine extensões, papéis existentes e a necessidade de restaurar a chave do Vault antes de executar. Resolva divergências na cópia de ensaio. Preserve o arquivo original.

```bash
read -rsp 'URI descartável, localhost ou 127.0.0.1: ' LOCAL_DB_URL
printf '\n'
case "$LOCAL_DB_URL" in
  *@127.0.0.1:*|*@localhost:*) ;;
  *) printf 'O destino deve ser local.\n' >&2; exit 1 ;;
esac
psql "$LOCAL_DB_URL" -X --single-transaction --set=ON_ERROR_STOP=1 \
  --file=banco/roles.sql --file=banco/schema.sql \
  --command 'SET session_replication_role = replica' --file=banco/data.sql
```

4. Reaplique no destino as customizações de políticas e gatilhos de Auth e Storage revisadas no passo 2. Crie ou confira os buckets conforme `banco/buckets.csv`, preservando visibilidade, limite de tamanho e MIME permitido. Reenvie os **arquivos reais** usando o endpoint S3 local e um perfil separado. A cópia dos metadados do banco não contém os bytes. Use o inventário para restaurar o `Content-Type` e verificar os metadados necessários. Caso já existam linhas de metadados restauradas e a API recuse o upload, trate o conflito somente no destino descartável, conforme o guia do Supabase.

```bash
aws configure --profile soph-restore-local
aws configure set s3.addressing_style path --profile soph-restore-local
read -rp 'Endpoint S3 local (http://127.0.0.1:...): ' LOCAL_S3
case "$LOCAL_S3" in
  http://127.0.0.1:*/*|http://localhost:*/*) ;;
  *) printf 'O endpoint S3 deve ser local.\n' >&2; exit 1 ;;
esac
while IFS= read -r bucket; do
  aws --profile soph-restore-local --region local --endpoint-url "$LOCAL_S3" \
    s3 cp "storage/$bucket/" "s3://$bucket/" --recursive --only-show-errors
done < banco/bucket-ids.txt
```

5. Rode novamente a consulta de `catalogo-controle.csv` no destino e compare total e fingerprint, antes de qualquer remapeamento local. Confira permissões com uma conta administrativa de teste e outra comum. Baixe do Storage restaurado e compare os bytes, MIME e o acesso público ou privado com o inventário. Aponte a aplicação de ensaio apenas para o Supabase local. Para verificar imagens externas sem depender do Imgur, sirva o arquivo copiado apenas na rede local usando o mapa de URLs.
6. Registre a data, versão do backup, hashes, total de fornecedores e resultado da verificação. A reversão só pode ser dada como comprovada para o pacote efetivamente restaurado. O ensaio sintético do gerenciador já confirmou o método em PostgreSQL e Storage reais, mas é distinto do ensaio do backup oficial.

[Backups do Supabase e limites do plano Free](https://supabase.com/docs/guides/platform/backups)
