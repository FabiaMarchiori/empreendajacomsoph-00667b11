// Isolated browser verification: all Supabase traffic is intercepted; no real records are written.
import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.NEWS_PREVIEW_URL || 'http://localhost:3000';
const out = process.env.NEWS_ARTIFACTS || '/tmp/supplier-news-captures';
await mkdir(out, { recursive: true });
const names = ['ACESSÓRIOS E LAÇOS','AVIAMENTOS, ARMARINHOS E ARTESANATO','BIJOUTERIAS E SEMIJOIAS','BOLSAS, MOCHILAS E MALAS','COSMÉTICOS E PERFUMES','EMBALAGENS PERSONALIZADAS','EXPOSITORES, ÓCULOS E ACESSÓRIOS','FANTASIAS & FESTAS','FLORES ARTIFICIAIS','GAMES E ELETRÔNICOS','GARRAFAS E MARMITAS','GUARDA-CHUVAS E SOMBRINHAS','MAQUIAGEM','PAPELARIA FOFA','PEDRAS NATURAIS','PELÍCULAS E CAPINHAS','PERUCAS E CABELOS','PET SHOP','PRESENTES E PELÚCIAS','PRODUTOS SHOPEE','UNHAS E CILIOS','UTILIDADES DOMESTICAS'];
const added = [1,6,7,8,11,14,17,19];
const now = Date.now();
const recent = new Date(now - 86400000).toISOString(), old = '2020-01-01T00:00:00Z';
const cats = names.map((categoria, i) => ({ id:i+1,categoria,imagem_url:null,created_at:added.includes(i)?recent:old }));
const suppliers = Array.from({length:422},(_,i)=>({id:i+1,nome_loja:`Loja Teste ${String(i+1).padStart(3,'0')}`,categoria:names[i%22],logo_url:null,mockup_url:null,codigo_fornecedor:`F${i+1}`,created_at:i<98?recent:old,Whatsapp:null,Instagram_url:null,Endereco:null}));
const user = {id:'11111111-1111-4111-8111-111111111111',email:'preview@example.test',aud:'authenticated',role:'authenticated',created_at:old,user_metadata:{first_name:'Avaliação'}};
const token = `${Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')}.${Buffer.from(JSON.stringify({sub:user.id,exp:Math.floor(now/1000)+86400,role:'authenticated'})).toString('base64url')}.fixture`;
const session = {access_token:token,refresh_token:'fixture',expires_in:86400,expires_at:Math.floor(now/1000)+86400,token_type:'bearer',user};
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const results=[];
try {
 const context=await browser.newContext();
 await context.addInitScript(({session,origin})=>{
  if(location.origin === origin) localStorage.setItem('sb-ospnuclymrxjoqwyolfn-auth-token',JSON.stringify(session));
 },{session,origin:new URL(base).origin});
 let noNews=false, bolsas=false;
 const favorites=new Set();
 await context.route('**/*.supabase.co/**',async route=>{
  const req=route.request(), url=new URL(req.url()); const path=url.pathname;
  let data=[];
  if(path.includes('/auth/')) data=user;
  else if(path.includes('/rpc/')) data=!path.includes('has_erp_access');
  else if(path.endsWith('/assinaturas')) data=[{id:'fixture',user_id:user.id,status:'ativa',plano:bolsas?'starter_bolsas':'premium',data_expiracao:null}];
  else if(path.endsWith('/categorias')) data=cats.map(c=>({...c,created_at:noNews?old:c.created_at}));
  else if(path.endsWith('/fornecedores')) {
   data=suppliers.map(s=>({...s,created_at:noNews?old:s.created_at}));
   const id=url.searchParams.get('id'); if(id) data=data.find(s=>s.id===Number(id.replace('eq.','')))||null;
  } else if(path.endsWith('/favoritos')) {
   if(req.method()==='POST') favorites.add(req.postDataJSON().fornecedor_id);
   if(req.method()==='DELETE') favorites.delete(Number(url.searchParams.get('fornecedor_id').replace('eq.','')));
   data=[...favorites].map(fornecedor_id=>({fornecedor_id}));
  } else if(path.endsWith('/profiles')) data={id:user.id,first_name:'Avaliação',last_name:'Visual'};
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data),headers:{'access-control-allow-origin':'*'}});
 });
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of (process.env.NEWS_WIDTHS || "320,390,768,1440").split(",").map(Number)) {
  await page.setViewportSize({width,height:width<600?900:1000});
  for(const [slug,path] of [['home','/'],['central','/fornecedores'],['importadoras','/fornecedores/importadoras-25'],['categorias','/fornecedores/importadoras-25/categorias'],['novos','/fornecedores?novos=1']]) {
   console.log(`Checking ${width}px ${path}`);
   await page.goto(base+path);await page.locator('h1').first().waitFor();
   if(slug==='categorias') {
    await expect(page.locator('.importadoras-category-card')).toHaveCount(22);
    await expect(page.getByText('NOVA',{exact:true})).toHaveCount(8);
    for (const image of await page.locator('.importadoras-category-art img').all()) {
     await image.scrollIntoViewIfNeeded(); await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
    }
    await page.evaluate(()=>window.scrollTo(0,0));
   } else if(slug==='novos') {
    await expect(page.getByRole('button',{name:/Ver fornecedor/})).toHaveCount(98);
    await expect(page.getByText('NOVO',{exact:true})).toHaveCount(98);
   } else await expect(page.getByRole('complementary',{name:'Novidades da Central de Fornecedores'})).toBeVisible();
   await page.waitForTimeout(400);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
   if(overflow) throw new Error(`Horizontal overflow: ${width} ${path}`);
   await page.screenshot({path:`${out}/${slug}-${width}.png`,fullPage:true});
   results.push({width,path,status:'passed'});
  }
 }
 // Query parameter and search composition; persisted favorites and correct profile destination.
 await page.goto(base+'/fornecedores/importadoras-25/busca?novos=1&origem=teste');
 await expect(page.getByRole('button',{name:/Ver fornecedor/})).toHaveCount(98);
 await page.getByRole('textbox',{name:'Buscar por nome da loja ou código'}).fill('F001');
 await expect(page.getByRole('button',{name:/Ver fornecedor/})).toHaveCount(1);
 await page.getByRole('button',{name:'Adicionar Loja Teste 001 aos favoritos'}).click();
 await expect(page.getByRole('button',{name:'Remover Loja Teste 001 dos favoritos'})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('button',{name:'Remover Loja Teste 001 dos favoritos'})).toBeVisible();
 await page.getByRole('button',{name:'Novos fornecedores',exact:true}).click();
 await expect(page).toHaveURL(/origem=teste/); expect(new URL(page.url()).searchParams.has('novos')).toBe(false);
 await page.getByRole('button',{name:'Ver fornecedor Loja Teste 001',exact:true}).click();
 await expect(page).toHaveURL(/fornecedor\/1$/);
 results.push({test:'Search + query preservation + favorites + profile navigation',status:'passed'});
 noNews=true;await page.goto(base+'/');await page.locator('h1').first().waitFor();await page.waitForTimeout(500);
 await expect(page.locator('.supplier-news')).toHaveCount(0);
 await page.goto(base+'/fornecedores?novos=1');await expect(page.getByText('Nenhum fornecedor novo no momento.')).toBeVisible();
 await page.getByRole('button',{name:'Novos fornecedores',exact:true}).first().click();
 expect(new URL(page.url()).searchParams.has('novos')).toBe(false);
 results.push({test:'Empty news hides notices and filter can be removed',status:'passed'});
 bolsas=true;noNews=false;await page.goto(base+'/fornecedores?novos=1');await page.locator('h1').first().waitFor();await page.waitForTimeout(500);
 await expect(page.locator('.supplier-news')).toHaveCount(0);await expect(page.getByRole('button',{name:/Ver fornecedor/})).toHaveCount(0);
 results.push({test:'Bolsas-only plan cannot see ecosystem news/results',status:'passed'});
 expect(errors).toEqual([]);
 await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));
 console.log(JSON.stringify({passed:results.length,artifacts:out},null,2));
} finally {await browser.close();}
