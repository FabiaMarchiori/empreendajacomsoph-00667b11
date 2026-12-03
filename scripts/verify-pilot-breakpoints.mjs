// Isolated browser verification: all Supabase traffic is intercepted; no real records are written.
import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.NEWS_PREVIEW_URL || 'http://localhost:3003';
const out = process.env.NEWS_ARTIFACTS || '/workspace/artifacts/bolsas-v2';
await mkdir(out, { recursive: true });
const names = ['ACESSÓRIOS E LAÇOS','AVIAMENTOS, ARMARINHOS E ARTESANATO','BIJOUTERIAS E SEMIJOIAS','BOLSAS, MOCHILAS E MALAS','COSMÉTICOS E PERFUMES','EMBALAGENS PERSONALIZADAS','EXPOSITORES, ÓCULOS E ACESSÓRIOS','FANTASIAS & FESTAS','FLORES ARTIFICIAIS','GAMES E ELETRÔNICOS','GARRAFAS E MARMITAS','GUARDA-CHUVAS E SOMBRINHAS','MAQUIAGEM','PAPELARIA FOFA','PEDRAS NATURAIS','PELÍCULAS E CAPINHAS','PERUCAS E CABELOS','PET SHOP','PRESENTES E PELÚCIAS','PRODUTOS SHOPEE','UNHAS E CILIOS','UTILIDADES DOMESTICAS'];
const added = [1,6,7,8,11,14,17,19];
const now = Date.now();
const recent = new Date(now - 86400000).toISOString(), old = '2020-01-01T00:00:00Z';
const cats = names.map((categoria, i) => ({ id:i+1,categoria,imagem_url:null,created_at:added.includes(i)?recent:old }));
const suppliers = Array.from({length:72},(_,i)=>({id:i+1,nome_loja:`Loja Teste ${String(i+1).padStart(3,'0')}`,categoria:names[3],logo_url:null,mockup_url:null,codigo_fornecedor:`F${i+1}`,created_at:i<12?recent:old,Whatsapp:i%2?'5511999999999':null,Instagram_url:i%2?'https://www.instagram.com/fixture/':null,Endereco:i%2?'Rua de teste, 1':null}));
suppliers.push({...suppliers[0],id:101,nome_loja:'Outra categoria',categoria:'PET SHOP'});
const user = {id:'11111111-1111-4111-8111-111111111111',email:'preview@example.test',aud:'authenticated',role:'authenticated',created_at:old,user_metadata:{first_name:'Avaliação'}};
const token = `${Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')}.${Buffer.from(JSON.stringify({sub:user.id,exp:Math.floor(now/1000)+86400,role:'authenticated'})).toString('base64url')}.fixture`;
const session = {access_token:token,refresh_token:'fixture',expires_in:86400,expires_at:Math.floor(now/1000)+86400,token_type:'bearer',user};
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const results=[];
try {
 const touch=process.env.NEWS_TOUCH === '1';
 const context=await browser.newContext({hasTouch:touch,isMobile:touch,deviceScaleFactor:Number(process.env.NEWS_SCALE || 1)});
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
 for(const pattern of ['https://wa.me/**','https://www.instagram.com/**','https://maps.google.com/**']) await context.route(pattern,route=>route.fulfill({contentType:'text/html',body:'<title>Contato isolado de teste</title>'}));
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));

 const path='/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas';
 for(const width of (process.env.NEWS_WIDTHS||'390,768,900,1008,1024,1366,1440').split(',').map(Number)) {
  await page.setViewportSize({width,height:768});await page.goto(base+path);
  await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  const desktop=width>=1024 || (!process.env.EXPECT_BEFORE && width>=900 && !touch);
  const expected=desktop?3:width>=768?2:1;
  const columns=()=>page.locator('.supplier-pilot-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
  await expect.poll(columns).toBe(expected);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('.category-supplier-card').evaluateAll(cards=>cards.every(c=>c.scrollWidth<=c.clientWidth+1))).toBe(true);
  const separated=()=>page.locator('.category-supplier-card').evaluateAll(cards=>cards.every((card,index)=>{if(!index)return true;const a=cards[index-1].getBoundingClientRect(),b=card.getBoundingClientRect();return Math.abs(a.top-b.top)>1 || a.right+8<=b.left;}));
  expect(await separated()).toBe(true);
  for(const image of await page.locator('.category-supplier-card-product img').all()) if(await image.evaluate(i=>i.getBoundingClientRect().top<innerHeight)) await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
  await page.screenshot({path:`${out}/grade-${width}-${touch?'toque':'mouse'}-expandida.png`});
  if(width>=900 && !touch){
   await page.getByRole('button',{name:'Toggle Sidebar',exact:true}).first().click();await page.waitForTimeout(350);
   await expect.poll(columns).toBe(expected);
   expect(await separated()).toBe(true);
   await page.screenshot({path:`${out}/grade-${width}-mouse-recolhida.png`});
   await page.getByRole('button',{name:'Toggle Sidebar',exact:true}).first().click();
  }
  results.push({width,touch,scale:Number(process.env.NEWS_SCALE||1),columns:expected,status:'passed'});
 }
 expect(errors).toEqual([]);
 await context.unrouteAll({behavior:'wait'});
 await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results));
} finally {await browser.close();}
