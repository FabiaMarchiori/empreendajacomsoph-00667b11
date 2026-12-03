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
 for(const width of (process.env.NEWS_WIDTHS||'320,360,390,430,768,1024,1366,1440').split(',').map(Number)) {
  await page.setViewportSize({width,height:width===1366?768:900});
  await page.goto(base+path);
  await expect(page.locator('.category-supplier-card')).toHaveCount(72);
  await page.waitForTimeout(400);
  await expect(page.locator('.supplier-pilot-hero img')).toHaveCount(1);
  expect(await page.locator('.supplier-pilot-hero').evaluate(e=>getComputedStyle(e,'::before').content)).toMatch(/none|normal/);
  expect(await page.locator('.supplier-pilot-hero img').evaluate(i=>getComputedStyle(i).filter)).toContain('contrast');
  for(const image of await page.locator('.supplier-pilot-hero img').all()) {
   await expect.poll(()=>image.evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
   expect(await image.evaluate(i=>getComputedStyle(i).objectFit)).toBe('contain');
  }
  const rings=await page.locator('.category-supplier-card').evaluateAll(cards=>cards.map(c=>({tone:c.dataset.tone,studio:c.dataset.studioTest,ring:getComputedStyle(c.querySelector('.category-supplier-card-logo')).borderTopColor,logoFilter:getComputedStyle(c.querySelector('.category-supplier-card-logo')).filter,productFilter:getComputedStyle(c.querySelector('.category-supplier-card-product img')).filter})));
  expect(new Set(rings.map(r=>r.ring)).size).toBe(6);
  for(const ring of rings){expect(ring.logoFilter).toBe('none');expect(ring.productFilter).toContain('drop-shadow');if(!ring.studio) expect(ring.productFilter).toContain('saturate');}
  const cards=await page.locator('.category-supplier-card').evaluateAll(cards=>cards.map(c=>({tone:c.dataset.tone,studio:c.dataset.studioTest,src:c.querySelector('.category-supplier-card-product img').getAttribute('src'),logo:c.querySelector('.category-supplier-card-logo').getBoundingClientRect().width,cardWidth:c.getBoundingClientRect().width,cardHeight:c.getBoundingClientRect().height,mainTop:c.querySelector('.category-supplier-card-logo').getBoundingClientRect().top-c.getBoundingClientRect().top,overflow:c.scrollWidth>c.clientWidth})));
  const family=tone=>tone==='magenta'||tone==='coral'?'pink':tone;
  for(let i=0;i<cards.length;i++){
   for(const distance of [1,2,3]) if(i>=distance) expect(family(cards[i].tone)).not.toBe(family(cards[i-distance].tone));
   expect(cards[i].logo).toBeGreaterThanOrEqual(68);
   expect(cards[i].mainTop).toBeLessThan(30);
   expect(cards[i].overflow).toBe(false);
   for(const distance of [1,2,3]) if(i>=distance) expect(cards[i].src).not.toBe(cards[i-distance].src);
  }
  expect(new Set(cards.map(c=>c.src)).size).toBe(49);
  expect(new Set(cards.map(c=>c.tone)).size).toBe(6);
  const spacing=await page.locator('.supplier-pilot-grid').evaluate(g=>({x:parseFloat(getComputedStyle(g).columnGap),y:parseFloat(getComputedStyle(g).rowGap)}));
  expect(spacing.x).toBeGreaterThanOrEqual(20);expect(spacing.y).toBeGreaterThanOrEqual(width<768?18:24);
  if(width>=1366) expect(cards[0].cardWidth/cards[0].cardHeight).toBeLessThan(1.65);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const columns=await page.locator('.supplier-pilot-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
  if(width>=1024) expect(columns).toBe(3);
  if(width===768) expect(columns).toBe(2);
  if(width<768) expect(columns).toBe(1);
  await expect.poll(()=>page.locator('.category-supplier-card-product img').first().evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
  await page.screenshot({path:`${out}/piloto-${width}.png`});
  if(width===390 || width===1366) await page.locator('.supplier-pilot-grid').screenshot({path:`${out}/grade-${width}.png`});
  if(width===1366){
   await page.getByRole('button',{name:'Toggle Sidebar',exact:true}).first().click();
   await page.waitForTimeout(350);
   expect(await page.locator('.supplier-pilot-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(3);
   await page.screenshot({path:`${out}/piloto-${width}-sidebar-recolhida.png`});
  }
  results.push({width,columns,status:'passed'});
 }
 await page.getByRole('searchbox',{name:'Buscar nesta categoria'}).fill('F012');
 await expect(page.locator('.category-supplier-card')).toHaveCount(1);
 await page.getByRole('button',{name:'Adicionar Loja Teste 012 aos favoritos'}).click();
 await expect(page.getByRole('button',{name:'Remover Loja Teste 012 dos favoritos'})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Favoritos desta categoria'}).click();
 await expect(page.locator('.category-supplier-card')).toHaveCount(1);
 await expect(page.getByRole('link',{name:'WhatsApp de Loja Teste 012',exact:true})).toHaveAttribute('href','https://wa.me/5511999999999');
 await expect(page.getByRole('link',{name:'Instagram de Loja Teste 012',exact:true})).toHaveAttribute('href','https://www.instagram.com/fixture/');
 await expect(page.getByRole('link',{name:'Localização de Loja Teste 012',exact:true})).toHaveAttribute('href','https://maps.google.com/maps?q=Rua%20de%20teste%2C%201');
 expect(page.url()).toContain('/categoria/');
 for(const label of ['WhatsApp','Instagram','Localização']) {
  const popupPromise=context.waitForEvent('page');
  await page.getByRole('link',{name:`${label} de Loja Teste 012`,exact:true}).click();
  const popup=await popupPromise;await popup.waitForLoadState('domcontentloaded');
  expect(page.url()).toContain('/categoria/');await popup.close();
 }
 await page.getByRole('button',{name:'Novos fornecedores desta categoria'}).click();
 await expect(page.locator('.category-supplier-card')).toHaveCount(12);
 await page.getByRole('combobox',{name:'Ordenar fornecedores'}).selectOption('reverse');
 await expect(page.locator('.category-supplier-card').first()).toHaveAttribute('data-supplier-id','12');
 await page.getByRole('link',{name:'Ver fornecedor Loja Teste 012',exact:true}).click();
 await expect(page).toHaveURL(/fornecedor\/12$/);
 await page.goto(base+'/fornecedores/importadoras-25/categoria/pet-shop');
 await expect(page.locator('.category-supplier-card')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Ver fornecedor Outra categoria',exact:true})).toBeVisible();
 await page.screenshot({path:`${out}/categoria-legado-preservada.png`});
 await page.goto(base+path);noNews=true;await page.reload();
 await expect(page.locator('.category-supplier-card')).toHaveCount(72);
 await expect(page.getByText('NOVO',{exact:true})).toHaveCount(0);
 expect(errors).toEqual([]);
 await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));
 await context.unrouteAll({behavior:'wait'});
 console.log(JSON.stringify({passed:results.length,artifacts:out}));
} finally {await browser.close();}
