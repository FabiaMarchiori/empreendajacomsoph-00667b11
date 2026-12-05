// Isolated browser verification: all Supabase traffic is intercepted; no real records are written.
import { chromium, expect } from '@playwright/test';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const base = process.env.NEWS_PREVIEW_URL || 'http://localhost:3003';
const out = process.env.NEWS_ARTIFACTS || '/workspace/artifacts/bolsas-v2';
await mkdir(out, { recursive: true });
const names = ['ACESSÓRIOS E LAÇOS','AVIAMENTOS, ARMARINHOS E ARTESANATO','BIJOUTERIAS E SEMIJOIAS','BOLSAS, MOCHILAS E MALAS','COSMÉTICOS E PERFUMES','EMBALAGENS PERSONALIZADAS','EXPOSITORES, ÓCULOS E ACESSÓRIOS','FANTASIAS & FESTAS','FLORES ARTIFICIAIS','GAMES E ELETRÔNICOS','GARRAFAS E MARMITAS','GUARDA-CHUVAS E SOMBRINHAS','MAQUIAGEM','PAPELARIA FOFA','PEDRAS NATURAIS','PELÍCULAS E CAPINHAS','PERUCAS E CABELOS','PET SHOP','PRESENTES E PELÚCIAS','PRODUTOS SHOPEE','UNHAS E CILIOS','UTILIDADES DOMESTICAS'];
const added = [1,6,7,8,11,14,17,19];
const now = Date.now();
const recent = new Date(now - 86400000).toISOString(), old = '2020-01-01T00:00:00Z';
const cats = names.map((categoria, i) => ({ id:i+1,categoria,imagem_url:null,created_at:added.includes(i)?recent:old }));
if(!process.env.BAGS_CATALOG) throw new Error('BAGS_CATALOG must point to a read-only catalog snapshot');
const suppliers=JSON.parse(await readFile(process.env.BAGS_CATALOG,'utf8'));
suppliers.push({id:99999,nome_loja:'Outra categoria',categoria:'PET SHOP',created_at:old});
const user = {id:'11111111-1111-4111-8111-111111111111',email:'preview@example.test',aud:'authenticated',role:'authenticated',created_at:old,user_metadata:{first_name:'Avaliação'}};
const token = `${Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')}.${Buffer.from(JSON.stringify({sub:user.id,exp:Math.floor(now/1000)+86400,role:'authenticated'})).toString('base64url')}.fixture`;
const session = {access_token:token,refresh_token:'fixture',expires_in:86400,expires_at:Math.floor(now/1000)+86400,token_type:'bearer',user};
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
const results=[];
try {
 const touch=process.env.NEWS_TOUCH === '1';
 const context=await browser.newContext({hasTouch:touch,isMobile:touch,deviceScaleFactor:Number(process.env.NEWS_SCALE || 1),...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}}:{})});
 if(process.env.HTTPS_PROXY) await context.route('https://**/*',async route=>{try{const response=await route.fetch();await route.fulfill({response});}catch(error){if(!/disposed|closed/i.test(String(error)))throw error;}});
 await context.addInitScript(({session,origin})=>{
  if(location.origin === origin) localStorage.setItem('sb-ospnuclymrxjoqwyolfn-auth-token',JSON.stringify(session));
 },{session,origin:new URL(base).origin});
 let noNews=false, bolsas=false;
 const favorites=new Set();
 await context.route('**/*.supabase.co/**',async route=>{
  const req=route.request(), url=new URL(req.url()); const path=url.pathname;
  if(path.includes('/storage/')) {const response=await route.fetch();await route.fulfill({response});return;}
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
 const fixedKinds={75:['backpack'],66:['backpack'],72:['backpack'],64:['school-backpack'],65:['school-backpack'],59:['backpack'],76:['backpack'],380:['handbag'],381:['handbag'],395:['handbag'],373:['handbag'],360:['handbag'],369:['handbag'],365:['handbag'],60:['suitcase','luggage-set'],55:['suitcase','luggage-set']};
 const cardData=()=>page.locator('.category-supplier-card').evaluateAll(cards=>cards.map(c=>({id:Number(c.dataset.supplierId),name:c.querySelector('h2').textContent,code:c.querySelector('.category-supplier-card-code')?.textContent,tone:c.dataset.tone,src:c.querySelector('figure img').getAttribute('src'),label:c.querySelector('figure').dataset.illustrationLabel,kind:c.querySelector('figure').dataset.illustrationKind,filter:getComputedStyle(c.querySelector('figure img')).filter,fit:getComputedStyle(c.querySelector('figure img')).objectFit,background:getComputedStyle(c).backgroundImage,title:c.querySelector('h2').getAttribute('title'),aria:c.querySelector('h2').getAttribute('aria-label'),logoX:c.querySelector('.category-supplier-card-logo').getBoundingClientRect().x,logoRight:c.querySelector('.category-supplier-card-logo').getBoundingClientRect().right,logoTop:c.querySelector('.category-supplier-card-logo').getBoundingClientRect().top,nameX:c.querySelector('h2').getBoundingClientRect().x,nameTop:c.querySelector('h2').getBoundingClientRect().top,nameRight:c.querySelector('h2').getBoundingClientRect().right,identityBottom:c.querySelector('.category-supplier-card-identity').getBoundingClientRect().bottom,productTop:c.querySelector('figure').getBoundingClientRect().top,productLeft:c.querySelector('figure').getBoundingClientRect().left,wordsIntact:[...c.querySelectorAll('.category-supplier-card-name-word')].every(w=>{const range=document.createRange();range.selectNodeContents(w);const boxes=[...range.getClientRects()];return boxes.length===1&&boxes[0].bottom<=c.querySelector('h2').getBoundingClientRect().bottom+2;}),height:c.getBoundingClientRect().height,clamp:getComputedStyle(c.querySelector('h2')).webkitLineClamp,contentClear:c.querySelector('.category-supplier-card-identity').getBoundingClientRect().bottom<=c.querySelector('footer').getBoundingClientRect().top-1,overflow:c.scrollWidth>c.clientWidth+1})));
 for(const width of (process.env.NEWS_WIDTHS||'320,360,375,390,402,430,768,1366,1440').split(',').map(Number)) {
  favorites.clear();
  await page.setViewportSize({width,height:width===1366?768:900});await page.goto(base+path);
  await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  await page.locator('.supplier-pilot-grid').evaluate(async g=>{for(const c of g.children){c.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,25));}});
  await expect.poll(()=>page.locator('.category-supplier-card-product img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0)),{timeout:30000}).toBe(true);
  const cards=await cardData();
  const mobilePair=width>=375&&width<768;
  expect(new Set(cards.map(c=>c.id)).size).toBe(72);expect(new Set(cards.map(c=>c.src)).size).toBe(40);
  for(const c of cards){expect(c.filter).toBe('none');expect(c.fit).toBe('contain');expect(c.background.match(/gradient/g).length).toBe(6);expect(c.overflow).toBe(false);expect(c.contentClear).toBe(true);expect(c.title).toBe(c.name);expect(c.aria).toBe(c.name);expect(c.clamp).toBe('3');expect(c.wordsIntact).toBe(true);expect(c.nameX).toBeGreaterThan(c.logoRight);expect(Math.abs(c.nameTop-c.logoTop)).toBeLessThan(1);if(mobilePair)expect(c.identityBottom).toBeLessThanOrEqual(c.productTop);else expect(c.nameRight).toBeLessThanOrEqual(c.productLeft);if(fixedKinds[c.id])expect(fixedKinds[c.id]).toContain(c.kind);}
  const columns=await page.locator('.supplier-pilot-grid').evaluate(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(width>=1024||(width>=900&&!touch)?3:width>=768||mobilePair?2:1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(new Set(cards.map(c=>c.height)).size).toBe(1);
  if(mobilePair)expect(cards[0].height).toBe(280);else expect(cards[0].height).toBeLessThanOrEqual(200);
  expect(cards.find(c=>c.id===65).label).toBe('Mochila escolar azul e rosa');
  expect(cards.find(c=>c.id===64).label).toBe('Mochila escolar amarela');
  await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(300);
  const style='iframe[title="Netlify Drawer"]{visibility:hidden!important;}';
  await page.screenshot({path:`${out}/tela-${width}.png`,style});await page.screenshot({path:`${out}/pagina-completa-${width}.png`,fullPage:true,style});
  const rect=await page.locator('.category-supplier-card').evaluateAll(cards=>{const a=cards[0].getBoundingClientRect(),b=cards[8].getBoundingClientRect();return {x:a.x,y:a.y+scrollY,width:cards[0].parentElement.getBoundingClientRect().width,height:b.bottom-a.top};});
  await page.screenshot({path:`${out}/primeiros-nove-${width}.png`,clip:rect,fullPage:true,style});
  for(const id of [75,66,68,385,363,64,65,60,55])await page.locator(`[data-supplier-id="${id}"]`).screenshot({path:`${out}/card-${id}-${width}.png`,style});
  await writeFile(`${out}/catalogo-${width}.json`,JSON.stringify(cards,null,2));
  if(width===1366){await page.getByRole('button',{name:'Toggle Sidebar',exact:true}).first().click();await page.waitForTimeout(350);expect(await page.locator('.supplier-pilot-grid').evaluate(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length)).toBe(3);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`${out}/sidebar-recolhida-1366.png`,style});}
  const initial=new Map(cards.map(c=>[c.id,c.src]));
  await page.getByRole('combobox',{name:'Ordenar fornecedores'}).selectOption('reverse');
  for(const c of await cardData())expect(c.src).toBe(initial.get(c.id));
  await page.getByRole('searchbox',{name:'Buscar nesta categoria'}).fill('F067');await expect(page.locator('.category-supplier-card')).toHaveCount(1);
  expect((await cardData())[0].src).toBe(initial.get(75));
  await page.getByRole('button',{name:'Adicionar ALVARO ATACADÃO aos favoritos'}).click();
  await page.reload();await page.getByRole('button',{name:'Favoritos desta categoria'}).click();await expect(page.locator('.category-supplier-card')).toHaveCount(1);expect((await cardData())[0].src).toBe(initial.get(75));
  await page.getByRole('button',{name:'Novos fornecedores desta categoria'}).click();for(const c of await cardData())expect(c.src).toBe(initial.get(c.id));
  results.push({width,columns,cards:72,images:40,specialties:16,stableAssignment:true,wholeWords:true,overflow:false});
 }
 await page.goto(base+path);await expect(page.locator('.category-supplier-card')).toHaveCount(72);
 for(const label of ['WhatsApp','Instagram','Localização']){
  const link=page.getByRole('link',{name:`${label} de ALVARO ATACADÃO`,exact:true});
  await expect(link).toHaveAttribute('target','_blank');
  const popupPromise=context.waitForEvent('page');await link.click();const popup=await popupPromise;await popup.waitForLoadState('domcontentloaded');expect(page.url()).toContain('/categoria/');await popup.close();
 }
 await page.getByRole('link',{name:'Ver fornecedor ALVARO ATACADÃO',exact:true}).click();await expect(page).toHaveURL(new RegExp("fornecedor/75$"));
 await page.goto(base+'/fornecedores/importadoras-25/categoria/pet-shop');await expect(page.locator('.category-supplier-card')).toHaveCount(0);
 expect(errors).toEqual([]);await context.unrouteAll({behavior:'wait'});
 await writeFile(`${out}/results.json`,JSON.stringify({data:'Business catalog read-only snapshot; authenticated account and favorites isolated in browser, no DB writes',unifiedGrid:true,results},null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
