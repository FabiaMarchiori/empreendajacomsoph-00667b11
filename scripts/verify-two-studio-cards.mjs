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
 const {readFile}=await import('node:fs/promises');
 for(const width of [390,430,1366,1440]) {
  await page.setViewportSize({width,height:width===1366?768:900});await page.goto(base+path);
  await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  await expect(page.locator('[data-studio-test]')).toHaveCount(2);
  const snapshot=await page.locator('.category-supplier-card').evaluateAll(cards=>cards.map(c=>({id:c.dataset.supplierId,html:c.outerHTML,background:getComputedStyle(c).backgroundImage,logoBorder:getComputedStyle(c.querySelector('.category-supplier-card-logo')).borderTopColor,filter:getComputedStyle(c.querySelector('.category-supplier-card-product img')).filter,width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height})));
  const baseline=JSON.parse(await readFile(`${process.env.STUDIO_BASELINE || '/workspace/artifacts/pr36-studio-baseline'}/baseline-${width}.json`,'utf8'));
  for(const unchanged of snapshot.filter(c=>!['1','2'].includes(c.id))) {
   const previous=baseline.find(c=>c.id===unchanged.id);
   if(process.env.STUDIO_STRICT_SURFACES==='1') expect(unchanged).toEqual(previous);
   else expect({id:unchanged.id,html:unchanged.html,width:unchanged.width,height:unchanged.height}).toEqual({id:previous.id,html:previous.html,width:previous.width,height:previous.height});
  }
  for(const id of [1,2]) {
   const card=page.locator(`[data-supplier-id="${id}"]`);await card.scrollIntoViewIfNeeded();
   const image=card.locator('.category-supplier-card-product img');await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
   const composition=await card.evaluate(c=>{const card=c.getBoundingClientRect(),box=c.querySelector('figure').getBoundingClientRect(),img=c.querySelector('figure img').getBoundingClientRect();return {width:box.width/card.width,height:img.height/box.height,fit:getComputedStyle(c.querySelector('figure img')).objectFit};});
   expect(composition.width).toBeGreaterThan(.40);expect(composition.width).toBeLessThan(.45);
   expect(composition.height).toBeGreaterThan(.85);expect(composition.height).toBeLessThan(.95);expect(composition.fit).toBe('contain');
   await card.screenshot({path:`${out}/card-${id}-${width}.png`});
  }
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`${out}/pagina-${width}.png`});
  results.push({width,experimentalCards:2,unchangedCards:70,status:'passed'});
 }
 // The same two identities keep the test when searching/reversing/filtering.
 await page.getByRole('combobox',{name:'Ordenar fornecedores'}).selectOption('reverse');
 await expect(page.locator('[data-studio-test]')).toHaveCount(2);
 await page.getByRole('searchbox',{name:'Buscar nesta categoria'}).fill('F002');
 await expect(page.locator('.category-supplier-card')).toHaveCount(1);
 await expect(page.locator('[data-supplier-id="2"]')).toHaveAttribute('data-studio-test','turquoise');
 await page.getByRole('button',{name:'Adicionar Loja Teste 002 aos favoritos'}).click();
 await page.reload();await page.getByRole('button',{name:'Favoritos desta categoria'}).click();
 await expect(page.locator('[data-supplier-id="2"]')).toHaveAttribute('data-studio-test','turquoise');
 await page.getByRole('link',{name:'Ver fornecedor Loja Teste 002'}).click();await expect(page).toHaveURL(/fornecedor\/2$/);
 expect(errors).toEqual([]);await context.unrouteAll({behavior:'wait'});
 await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results));
} finally {await browser.close();}
