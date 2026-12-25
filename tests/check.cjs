// Isolated acceptance test. Does not read the deployed administrator password or database.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict')
const {spawn,execFileSync}=require('node:child_process'),{chromium}=require('playwright-core')
const dir=path.resolve(__dirname,'..'),php=process.env.TPP_PHP||'php'
const phpArgs=process.env.TPP_INI?['-c',process.env.TPP_INI]:[]
const base=process.env.TPP_WORK||path.resolve(dir,'.codex-work')
const tmp=process.env.TPP_WORK?process.env.TEMP:path.join(base,'tmp')
fs.mkdirSync(tmp,{recursive:true})
const slot=fs.mkdtempSync(path.join(tmp,'tpp-site-'))
const cache=process.env.XDG_CACHE_HOME||path.join(base,'cache')
const env={...process.env,TPP_HOME:path.join(slot,'data'),TEMP:tmp,TMP:tmp,TMPDIR:tmp,APPDATA:cache,LOCALAPPDATA:cache,HOME:slot,USERPROFILE:slot}
const browserPath=env.TPP_BROWSER||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f))
const artifacts=path.join(base,'checks')
fs.mkdirSync(artifacts,{recursive:true})
const origin='http://127.0.0.1:18792'
const delay=n=>new Promise(r=>setTimeout(r,n))
let server,browser
const done=[]
const test=t=>{done.push(t);console.log('PASS',t)}
async function run(){
 const access=execFileSync(php,[...phpArgs,'bin/admin.php','init'],{cwd:dir,env,encoding:'utf8',windowsHide:true})
 const pass=access.match(/Password:\s*(\S+)/)[1]
 server=spawn(php,[...phpArgs,'-S','127.0.0.1:18792','-t','public','router.php'],{env,cwd:dir,windowsHide:true,stdio:'ignore'})
 for(let i=0;i<50;i++){if(server.exitCode!==null)throw Error('PHP failed to start');try{if((await fetch(origin)).ok)break}catch{}await delay(100)}
 let csrf='',cookie=''
 async function ask(route,d,expect=200,token=csrf){
  const res=await fetch(origin+'/api/'+route,{headers:{cookie,'X-CSRF-Token':token,...(!(d instanceof FormData)?{'Content-Type':'application/json'}:{})},method:d?'POST':'GET',body:d?(d instanceof FormData?d:JSON.stringify(d)):undefined})
  const c=res.headers.get('set-cookie');if(c)cookie=c.split(';')[0]
  const v=await res.json();assert.equal(res.status,expect,route+' '+res.status+' '+v.error)
  if(v.csrf)csrf=v.csrf
  return v
 }
 const start=await ask('site')
 assert.equal(start.products.length,9);assert.equal(start.posts.length,3);test('seed and public API')
 for(const route of ['/','/catalog','/contact','/about','/wholesale','/track','/privacy','/guides','/guides/base','/product/candle','/sitemap.xml','/robots.txt','/admin']){
    const r=await fetch(origin+route);assert(r.ok,route);if(!route.includes('.'))assert((await r.text()).includes('lang="fa"'))
 }
 for(const route of ['/missing','/product/unknown','/storage/tpp.sqlite','/backend/boot.php'])assert.equal((await fetch(origin+route)).status,404)
 test('routes, SEO, private files and 404')
 await ask('admin',null,401);await ask('login',{username:'admin',password:'incorrect'},401)
 await ask('request',{kind:'quote'},403,'')
 const valid={kind:'quote',phone:'۰۹۱۲۱۲۳۴۵۶۷',name:'آزمون',items:[{id:start.products[0].id,qty:'۲۵',watts:'۱۲'}]}
 await ask('request',{...valid,items:[]},422);await ask('request',{...valid,phone:'bad'},422)
 await ask('request',{...valid,items:[{...valid.items[0],qty:'0'}]},422)
 await ask('request',{...valid,items:[{...valid.items[0],watts:900}]},422)
 test('CSRF, login and quote validation')
 const upload=(payload,blob,name)=>{const f=new FormData();f.append('payload',JSON.stringify(payload));f.append('file',blob,name);return f}
 const jpeg=new Blob([fs.readFileSync(path.join(dir,'public/images/TPP-01-Home.jpg'))],{type:'image/jpeg'})
 await ask('request',upload(valid,new Blob(['plain text']),'no.jpg'),422)
 const order=await ask('request',upload(valid,jpeg,'test.jpg'),201)
 await ask('track',{phone:'09120000000',code:order.code},404)
 assert.equal((await ask('track',{phone:valid.phone,code:order.code})).status,'new')
 await ask('request',{kind:'callback',phone:valid.phone,name:valid.name},201)
 test('Persian input, private attachment, tracking and callback')
 await ask('login',{username:'admin',password:pass})
 const admin=await ask('admin')
 const request=admin.leads.find(l=>l.code===order.code)
 assert.equal(request.items[0].qty,25)
 const uri=origin+'/api/files/'+request.attachment
 assert.equal((await fetch(uri)).status,401);assert.equal((await fetch(uri,{headers:{cookie}})).status,200)
 await ask('admin/lead',{id:request.id,status:'quoted',reply:'پیام فروش',note:'فقط مدیر'})
 const result=await ask('track',{phone:valid.phone,code:order.code})
 assert.equal(result.reply,'پیام فروش');assert(!('note' in result))
 test('sales workflow and private notes')
 const key=(await ask('admin/image',upload({},jpeg,'ok.jpg'))).key
 assert((await fetch(origin+'/api/files/'+key)).ok)
 for(const kind of ['products','posts']){
   const {id,...rest}=start[kind][0]
   const obj={...rest,kind,image:key,title:'نسخه آزمایشی',slug:'test-demo'}
   await ask('admin/save',obj);await ask('admin/save',obj,422)
   const saved=(await ask('site'))[kind].find(p=>p.slug===obj.slug);assert(saved)
   await ask('admin/save',{...saved,kind,active:false});assert(!(await ask('site'))[kind].find(p=>p.id===saved.id))
   await ask('admin/delete',{kind,id:saved.id});assert(!(await ask('admin'))[kind].find(p=>p.id===saved.id))
 }
 test('media, product and article CRUD and visibility')
 await ask('admin/save',{...start.settings,kind:'settings',phone:'02112345678'})
 assert.equal((await ask('site')).settings.phone,'02112345678')
 await ask('admin/save',{...start.settings,kind:'settings'})
 await ask('admin/password',{old:pass,password:pass+'-2'});await ask('logout',{})
 await ask('login',{username:'admin',password:pass},401)
 await ask('login',{username:'admin',password:pass+'-2'})
 test('settings and password change')
 const backup=execFileSync(php,[...phpArgs,'bin/admin.php','backup'],{cwd:dir,env,encoding:'utf8',windowsHide:true}).trim().replace(/^Backup: /,'')
 assert.equal(fs.readFileSync(path.join(backup,'tpp.sqlite')).subarray(0,15).toString(),'SQLite format 3')
 assert(fs.existsSync(path.join(backup,'files',key)))
 assert(fs.readdirSync(path.join(backup,'files')).length>=2)
 test('database and uploaded file backup')
 if(process.argv.includes('--api-only'))return
 browser=await chromium.launchPersistentContext(path.join(slot,'profile'),{executablePath:browserPath,env,headless:true,chromiumSandbox:true,timeout:18000,downloadsPath:slot,viewport:{width:1440,height:960},args:['--disable-crash-reporter','--disable-background-networking','--disable-component-update','--disk-cache-dir='+path.join(cache,'tpp-browser')]})
 const page=browser.pages()[0],errors=[]
 page.setDefaultTimeout(7500)
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 await browser.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 const visit=async(route,selector)=>{await page.goto(origin+route,{waitUntil:'domcontentloaded'});await page.locator(selector).first().waitFor({state:'visible'});await page.evaluate(()=>document.fonts.ready)}
 const snap=async(name)=>{await delay(350);await page.screenshot({path:path.join(artifacts,name+'.png'),fullPage:true,animations:'disabled'})}
 const noOverflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url()+' width '+page.viewportSize().width)
 await visit('/','.hero');await snap('home');await noOverflow()
 await page.getByLabel('اسلاید بعدی').click();await page.locator('.slide-1').waitFor()
 await page.getByLabel('جستجو',{exact:true}).click();await page.locator('dialog input').fill('GU10');assert.equal(await page.locator('.search-results a').count(),1)
 await page.keyboard.press('Escape')
 await page.locator('.story-pic').click()
 await page.locator('dialog .gallery-buttons button').last().click()
 assert((await page.locator('dialog').innerText()).includes('تطبیق نمونه'))
 await page.keyboard.press('Escape')
 await page.locator('.steps').getByText('شمعی',{exact:true}).click()
 assert((await page.locator('.proposal').innerText()).includes('۷ وات'))
 test('React home, carousel, search and selector')
 await visit('/catalog','.product-card');await snap('catalog')
 assert.equal(await page.locator('.product-card').count(),9)
 await page.locator('.power-grid button').getByText('۱۲ وات',{exact:true}).click()
 assert.equal(await page.locator('.product-card').count(),1)
 await page.getByText('پاک‌سازی',{exact:true}).click()
 await page.locator('.product-card button').nth(0).click();await page.locator('.product-card button').nth(1).click()
 await page.locator('.compare-bar .btn').click();await page.locator('dialog .btn').click()
 await page.locator('#form .form-line').nth(1).waitFor()
 assert.equal(await page.locator('#form .form-line').count(),2)
 test('catalog filters, comparison and quote carryover')
 await visit('/wholesale?product='+start.products[0].id+'&w=12','.form-line')
 await snap('wholesale')
 await page.locator('.add-line').click()
 await page.locator('[name=qty0]').fill('۱۲۰۰');await page.locator('[name=qty1]').fill('800')
 await page.locator('[name=name]').fill('نمونه رابط کاربر');await page.locator('[name=phone]').fill('۰۹۱۲۱۲۳۴۵۶۷')
 await page.locator('#form .btn.full').click()
 const code=await page.locator('.tracking bdi').innerText()
 await page.locator('.success a').click();await page.locator('[name=phone]').fill('09121234567')
 await page.locator('form .btn.full').click();await page.locator('.track-result').waitFor()
 assert((await page.locator('.track-result').innerText()).includes('جدید'));test('browser multi-item submission and tracking')
 await visit('/admin','[name=username]');await page.fill('[name=username]','admin');await page.fill('[name=password]',pass+'-2');await page.locator('form .btn').click()
 await page.locator('.metrics').waitFor();await snap('admin')
 await page.locator('tbody tr').filter({hasText:code}).getByText('بررسی').click()
 await page.selectOption('[name=status]','review');await page.fill('[name=reply]','در دست بررسی');await page.getByText('ذخیره وضعیت').click()
 await page.locator('.toast').waitFor()
 await page.getByRole('button',{name:'محصولات',exact:true}).click()
 await page.locator('.admin-card tbody tr').first().getByText('ویرایش').click()
 await page.locator('dialog input[name=title]').fill('لامپ ویرایش شده')
 await page.getByText('ذخیره محصول').click();await page.locator('dialog').waitFor({state:'hidden'})
 assert.equal((await ask('site')).products[0].title,'لامپ ویرایش شده')
 await ask('admin/save',{...start.products[0],kind:'products'})
 test('admin login, review and product edit in browser')
 for(const width of [390,320,768,1280]){
  await page.setViewportSize({width,height:844})
  for(const [route,sel] of [['/','.hero'],['/catalog','.catalog'],['/wholesale','.wholesale'],['/about','.about'],['/product/candle','.detail'],['/contact','.contact'],['/guides','.articles'],['/admin','.panel']]){
    await visit(route,sel);await noOverflow()
    if(width===390&&['/','/catalog','/wholesale'].includes(route))await snap('mobile-'+(route.slice(1)||'home'))
  }
 }
 assert.deepEqual(errors,[]);test('32 responsive routes and no unexpected browser errors')
}
run().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(-2).join(' '));process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close()
 if(server)server.kill()
 fs.writeFileSync(path.join(artifacts,'checks.json'),JSON.stringify({passed:done,failed:process.exitCode||0},null,2))
})
