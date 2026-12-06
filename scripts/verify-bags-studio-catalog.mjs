// Isolated browser verification: all Supabase traffic is intercepted; no real records are written.
import { chromium, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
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
 const context=await browser.newContext({hasTouch:touch,isMobile:touch,deviceScaleFactor:Number(process.env.NEWS_SCALE || 1),...(base.startsWith('https:')&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 if(base.startsWith('https:')&&process.env.HTTPS_PROXY) await context.route('https://**/*',async route=>{try{const response=await route.fetch();await route.fulfill({response});}catch(error){if(!/disposed|closed/i.test(String(error)))throw error;}});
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
 for(const width of (process.env.NEWS_WIDTHS||'320,390,430,768,1008,1366,1440').split(',').map(Number)) {
  await page.setViewportSize({width,height:width===1366?768:900});
  await page.goto(base+path);
  await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  await page.locator('.supplier-pilot-grid').evaluate(async grid=>{
   // Load every lazy image by scrolling the real page, then check the entire catalog.
   for(const card of grid.children){card.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,20));}
  });
  await expect.poll(()=>page.locator('.category-supplier-card-product img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0)),{timeout:30000}).toBe(true);
  await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(250);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('.category-supplier-card').evaluateAll(cards=>cards.every(c=>c.scrollWidth<=c.clientWidth+1))).toBe(true);
  const data=await page.locator('.category-supplier-card').evaluateAll(cards=>cards.map(card=>{
   const product=card.querySelector('figure'), image=product.querySelector('img'),r=card.getBoundingClientRect(),p=product.getBoundingClientRect();
   return {id:card.dataset.supplierId,tone:card.dataset.tone,finish:card.dataset.finish,src:image.getAttribute('src'),objectFit:getComputedStyle(image).objectFit,ratio:p.width/r.width,filters:getComputedStyle(image).filter,background:getComputedStyle(card).backgroundImage};
  }));
  await writeFile(`${out}/catalog-${width}.json`,JSON.stringify(data,null,2));
  expect(new Set(data.map(c=>c.src)).size).toBe(49);
  for(const card of data){expect(card.finish).toBe('studio');expect(card.objectFit).toBe('contain');expect(card.ratio).toBeGreaterThan(.39);expect(card.ratio).toBeLessThan(.46);expect(card.filters).toContain('drop-shadow');expect(card.background.match(/gradient/g).length).toBe(3);}
  await page.screenshot({path:`${out}/pagina-completa-${width}.png`,fullPage:true});
  if([390,430,1366,1440].includes(width)){
   const rect=await page.locator('.category-supplier-card').evaluateAll(cards=>{const first=cards[0].getBoundingClientRect(),last=cards[8].getBoundingClientRect();return {x:first.x,y:first.y+scrollY,width:cards[0].parentElement.getBoundingClientRect().width,height:last.bottom-first.top};});
   await page.screenshot({path:`${out}/primeiros-nove-${width}.png`,clip:rect,fullPage:true});
   for(const id of [1,2,3,49,72])await page.locator(`[data-supplier-id="${id}"]`).screenshot({path:`${out}/card-${id}-${width}.png`});
  }
  const before=data.map(c=>c.src);await page.reload();await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  expect(await page.locator('.category-supplier-card-product img').evaluateAll(images=>images.map(i=>i.getAttribute('src')))).toEqual(before);
  // Compare actual computed finish with the approved two-card CSS at the previous head.
  const reference=execFileSync('git',['show','be1ea59:src/components/suppliers/bags-studio-test.css'],{encoding:'utf8'});
  const tag=await page.addStyleTag({content:reference});
  const card=page.locator('.category-supplier-card').first();
  for(const tone of ['magenta','turquoise']) {
   await card.evaluate((c,tone)=>{c.dataset.tone=tone;c.dataset.finish='studio';delete c.dataset.studioTest;},tone);
   const sample=async()=>card.evaluate(c=>{const read=(e,pseudo)=>{const s=getComputedStyle(e,pseudo);return [s.backgroundImage,s.boxShadow,s.filter,s.top,s.bottom,s.left,s.right,s.width,s.height,s.objectFit,s.objectPosition,s.borderTopColor];};const p=c.querySelector('figure');return {card:read(c),img:read(p.querySelector('img')),product:read(p),contact:read(p,'::before'),surface:read(p,'::after'),logo:read(c.querySelector('.category-supplier-card-logo'))};});
   const current=await sample();
   await card.evaluate((c,tone)=>{delete c.dataset.finish;c.dataset.studioTest=tone;},tone);
   expect(await sample()).toEqual(current);
  }
  await tag.evaluate(e=>e.remove());
  // Whole-word regression using the original name string, never modifying app records.
  await page.reload();await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  const word=await page.locator('.category-supplier-card h2').nth(1).evaluate(h=>{h.textContent='ALVARO ATACADÃO';const r=document.createRange();r.setStart(h.firstChild,7);r.setEnd(h.firstChild,15);return {text:h.textContent,lines:r.getClientRects().length};});
  expect(word).toEqual({text:'ALVARO ATACADÃO',lines:1});
  results.push({width,all72Loaded:true,newImages:49,approvedFinishIdentical:true,wholeWords:true,overflow:false});
 }
 expect(errors).toEqual([]);await context.unrouteAll({behavior:'wait'});
 await writeFile(`${out}/results.json`,JSON.stringify({data:'Isolated test catalog; no real account or database writes',results},null,2));console.log(JSON.stringify(results));
} finally {await browser.close();}
