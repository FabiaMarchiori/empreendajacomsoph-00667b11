-- Register the Brás taxonomy without changing supplier memberships or drafts.
-- Serialize category writes while checking equivalent labels, including accents and punctuation.
do $migration$
begin
  lock table public.categorias in share row exclusive mode;

  insert into public.categorias (categoria)
  select requested.name
  from (values
    ('Acessórios'),
    ('Calçados Brás'),
    ('Jeans'),
    ('Moda Boutique'),
    ('Moda Evangélica'),
    ('Moda Farm (estilo)'),
    ('Moda Feminina'),
    ('Moda Fitness'),
    ('Moda Importada'),
    ('Moda Infantil'),
    ('Moda Masculina'),
    ('Moda Plus Size'),
    ('Moda Praia'),
    ('Modinha'),
    ('T-shirts'),
    ('Tricot')
  ) as requested(name)
  where not exists (
    select 1
    from public.categorias c
    where regexp_replace(translate(lower(c.categoria),
      'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc'), '[^a-z0-9]+', '', 'g')
      = regexp_replace(translate(lower(requested.name),
        'áàâãäéèêëíìîïóòôõöúùûüç', 'aaaaaeeeeiiiiooooouuuuc'), '[^a-z0-9]+', '', 'g')
  );
end;
$migration$;
