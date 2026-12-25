import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowUp,ArrowRight,ChevronDown,ChevronLeft,ClipboardList,Copy,FileText,Headphones,Menu,PhoneCall,Search,X,Check,Scale,MessageCircle,Download,PackageOpen} from 'lucide-react'

export const site=JSON.parse(document.getElementById('data').textContent)
export const {settings:s,products,posts}=site
export const path=location.pathname.replace(/\/+$/,'')||'/'
export const params=new URLSearchParams(location.search)
export const fa=n=>String(n??'').replace(/\d/g,x=>'۰۱۲۳۴۵۶۷۸۹'[x])
export const latin=n=>String(n??'').replace(/[۰-۹٠-٩]/g,x=>String(x.charCodeAt(0)%16))
export const normalize=q=>latin(q).trim().toLowerCase().replace(/ك/g,'ک').replace(/[يى]/g,'ی').replace(/[\u200c\s-]+/g,' ')
export const dateOf=v=>new Date(v.replace(' ','T')+'Z').toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'})
export const groupNames=[...new Set(products.map(p=>p.family))]
export const watts=p=>(p?.watts||'').split('،').filter(Boolean)
export const wattsLabel=p=>p?.watts?fa(p.watts.split('،').join('، '))+' وات':p?.base
export const stateNames={new:'جدید',review:'در حال بررسی',quoted:'پاسخ داده شده',done:'تکمیل‌شده',closed:'بسته‌شده'}
export const typeNames={quote:'استعلام قیمت',contact:'پیام تماس',callback:'درخواست تماس',sample:'تطبیق نمونه'}
export const media={
 white:[2,347,306,139,135],ribbed:[2,195,306,139,135],cylinder:[2,42,306,140,135],flame:[2,195,528,139,134],candle:[2,347,528,139,134],
 color:[2,43,529,138,132],spot:[2,347,751,139,133],e27:[2,195,751,139,133],e14:[2,43,751,138,133],
 gauge:[2,42,1466,277,159],parts:[2,0,45,300,192],metal:[1,239,1484,183,103],factory:[1,323,728,296,184],
 assembly:[4,0,537,1480,974],quote:[3,328,262,373,218],banner:[1,41,1241,320,143]
}
const refs=[null,['01-Home',660,1920],['02-Catalog',670,1920],['03-Wholesale',702,1920],['04-Promo',1536,1920]]
export const promo='/images/TPP-04-Promo.jpg'
export function Art({art,alt='',className='',fit='slice'}){
 if(/^[a-f0-9]{40}$/.test(art))return <img loading="lazy" src={'/api/files/'+art} className={'art '+className} alt={alt}/>
 const [id,x,y,w,h]=media[art]||media.white,[file,width,height]=refs[id]
 return <svg className={'art '+className} role={alt?'img':undefined} aria-label={alt||undefined} aria-hidden={!alt} viewBox={[x,y,w,h].join(' ')} preserveAspectRatio={'xMidYMid '+fit}><image width={width} height={height} href={'/images/TPP-'+file+'.jpg'}/></svg>
}
let csrf=''
let session
export async function api(endpoint,data,file){
 const options={headers:{Accept:'application/json'}}
 if(data!==undefined){
   if(!csrf)await getSession()
   options.method='POST'
   options.headers['X-CSRF-Token']=csrf
   if(file){const form=new FormData();form.append('file',file);form.append('payload',JSON.stringify(data));options.body=form}
   else{options.headers['Content-Type']='application/json';options.body=JSON.stringify(data)}
 }
 const res=await fetch('/api/'+endpoint,options)
 const payload=await res.json().catch(()=>({error:'پاسخ معتبر دریافت نشد. دوباره تلاش کنید.'}))
 if(payload.csrf)csrf=payload.csrf
 if(!res.ok||payload.error){const err=new Error(payload.error||'خطا در اجرای درخواست');err.status=res.status;throw err}
 return payload
}
export function getSession(){return session??=api('site').catch(err=>{session=null;throw err})}
export function readCart(){try{return JSON.parse(localStorage.getItem('tpp-cart')||'[]').filter(i=>products.some(p=>p.id===Number(i.id))).slice(0,20)}catch{return []}}
export function saveCart(lines){try{localStorage.setItem('tpp-cart',JSON.stringify(lines))}catch{}}
export function quoteUrl(p,watts=''){return '/wholesale?product='+p.id+(watts?'&w='+watts:'')}
export function Brand(){return <a className="brand" href="/" aria-label={s.name}><svg viewBox="0 0 56 56"><path fill="currentColor" d="M2 3h31a18.7 18.7 0 0 1 0 37.4H11V46L2 54V31.5h31a9.8 9.8 0 0 0 0-19.6H2zM2 17.3h30.8a4.4 4.4 0 1 1 0 8.8H2z"/><path fill="#ffc523" d="M16 45h10v9H16z"/></svg><span>{s.name}<small>TAMIN PART PARSIAN</small></span></a>}
export const Eyebrow=({children})=><span className="eyebrow"><i/>{children}</span>
export const More=({href,children})=><a href={href} className="more">{children}<ArrowLeft size={17}/></a>
export function Title({caption,children,action}){
 return <div className="section-title"><div>{caption&&<Eyebrow>{caption}</Eyebrow>}<h2>{children}</h2></div>{action}</div>
}
export function Crumbs({parent,title}){return <div className="crumbs"><a href="/">خانه</a><ChevronLeft/>{parent&&<><a href={parent[0]}>{parent[1]}</a><ChevronLeft/></>}{title}</div>}
export function Empty({children}){return <div className="empty"><PackageOpen/>{children}</div>}
export function Modal({title,children,close,wide=false}){
 const ref=useRef(null)
 useEffect(()=>{const dialog=ref.current;dialog.showModal();document.body.classList.add('locked')
 return()=>{dialog.close();document.body.classList.remove('locked')}},[])
 return <dialog ref={ref} aria-label={title} className={wide?'wide':''} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><div className="modal-body"><div className="modal-head"><h3>{title}</h3><button type="button" className="icon-btn" onClick={close} aria-label="بستن"><X/></button></div>{children}</div></dialog>
}
function SearchBox({close}){
 const [q,setQ]=useState('')
 const entries=[...products.map(p=>({...p,link:'/product/'+p.slug})),...posts.map(p=>({...p,link:'/guides/'+p.slug}))]
 const filtered=entries.filter(p=>normalize([p.title,p.family,p.base,p.sku,p.watts,p.category].join(' ')).includes(normalize(q)))
 return <Modal title="جستجو در سایت" close={close}><div className="input-icon"><Search/><input autoFocus placeholder="نام قطعه، توان یا کد محصول" value={q} onChange={e=>setQ(e.target.value)}/></div>
 <div className="search-results">{filtered.map(p=><a key={p.id} href={p.link}><Art art={p.image}/><span>{p.title}<small>{p.category||wattsLabel(p)}</small></span><ChevronLeft/></a>)}{!filtered.length&&<Empty>موردی پیدا نشد</Empty>}</div></Modal>
}
export function Header(){
 const [search,setSearch]=useState(false),[nav,setNav]=useState(false),[drop,setDrop]=useState(false)
 useEffect(()=>{const close=e=>{if(e.key==='Escape'){setNav(false);setDrop(false)}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[])
 return <><header className="top"><div className="wrap top-inner">
 <button className="icon-btn hamburger" onClick={()=>setNav(!nav)} aria-label="فهرست" aria-expanded={nav}>{nav?<X/>:<Menu/>}</button><Brand/>
 <nav className={nav?'open':''}>
 <a className={path==='/'?'active':''} href="/">خانه</a>
 <div className={'navgroup '+(path.startsWith('/product')||path==='/catalog'?'active':'')} onMouseLeave={()=>setDrop(false)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrop(false)}}>
 <a href="/catalog">محصولات</a><button type="button" className="drop-button" onClick={()=>setDrop(!drop)} aria-label="گروه‌های محصول" aria-expanded={drop}><ChevronDown size={16}/></button>
 <div className={'nav-menu '+(drop?'shown':'')}>{groupNames.map(f=><a key={f} href={'/catalog?group='+encodeURIComponent(f)}>{f}<ChevronLeft size={15}/></a>)}<a href="/catalog">همه محصولات</a></div>
 </div>
 {[['/about','درباره ما'],['/guides','راهنمای انتخاب'],['/contact','تماس با ما']].map(([href,title])=><a key={href} href={href} className={path.startsWith(href)?'active':''}>{title}</a>)}
 <a className="only-mobile" href="/track">پیگیری درخواست</a></nav>
 <div className="actions"><button aria-label="جستجو" className="icon-btn" onClick={()=>{setNav(false);setSearch(true)}}><Search/></button><a className="btn small" href="/wholesale"><ClipboardList size={18}/><span>استعلام قیمت <b>عمده</b></span></a></div>
 </div></header>{nav&&<button aria-label="بستن فهرست" className="nav-shade" onClick={()=>setNav(false)}/>}
 {search&&<SearchBox close={()=>setSearch(false)}/>}</>
}
export function CTA({title='برای خط تولیدتان قطعه می‌خواهید؟',subtitle='مدل لامپ و تیراژ موردنظرتان را برای واحد فروش بنویسید.',href='/wholesale',label='درخواست پیش‌فاکتور'}){
 return <section className="cta"><div className="wrap"><div><h2>{title}</h2><p>{subtitle}</p></div><a href={href} className="btn yellow">{label}<ArrowLeft/></a></div></section>
}
export function Footer(){
 return <footer><div className="wrap"><div className="foot-cols"><div><Brand/><p>تولیدکننده بدنه و حباب لامپ‌های LED و تأمین‌کننده قطعات مونتاژ برای صنعت روشنایی</p></div>
 <div><h4>محصولات</h4><a href="/catalog">بدنه و حباب لامپ</a><a href="/catalog?group=هالوژنی">قطعات هالوژنی</a><a href="/catalog?group=سرپیچ%20فلزی">سرپیچ‌های فلزی</a></div>
 <div><h4>دسترسی سریع</h4><a href="/about">درباره {s.name}</a><a href="/guides">راهنمای انتخاب قطعه</a><a href="/wholesale#faq">پرسش‌های متداول</a><a href="/track">پیگیری درخواست</a></div>
 <div><h4>ارتباط با فروش</h4><a className="foot-link" href="/wholesale"><FileText/>استعلام قیمت عمده</a><a className="foot-link" href={s.phone?'tel:'+latin(s.phone):'/contact?type=callback'}><PhoneCall/>{s.phone?fa(s.phone):'درخواست تماس'}</a><a href={promo} target="_blank" rel="noreferrer" className="foot-link"><Download/>پوستر معرفی محصولات</a></div></div>
 <div className="foot-end"><span>تمامی حقوق این وب‌سایت برای {s.name} محفوظ است.</span><a href="/privacy">حریم خصوصی</a><small>TAMIN PART PARSIAN</small><a href="#root">بازگشت به بالا <ArrowUp size={15}/></a></div></div></footer>
}
export function FAQ(){return s.faq?.length?<section className="soft" id="faq"><div className="wrap block faq"><div><Title caption="پرسش‌های متداول">پیش از سفارش</Title><p>پرسش دیگری دارید؟</p><a className="more" href="/contact"><Headphones/>ارتباط با واحد فروش</a></div>
 <div>{s.faq.map(([q,a],i)=><details key={i} open={i===0}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>:null}
export function ProductImage({p}){return <Art art={p.image} alt={p.title}/>}
export function Saved({code,again}){
 const [copied,copy]=useState(false)
 return <div className="success"><span><Check size={36}/></span><h2>درخواست شما ثبت شد</h2><p>برای مشاهده پاسخ واحد فروش، کد پیگیری را نگه دارید.</p><button className="tracking" onClick={async()=>{try{await navigator.clipboard.writeText(code);copy(true)}catch{}}}><bdi>{code}</bdi>{copied?<Check/>:<Copy/>}</button><a className="btn" href={'/track?code='+code}>پیگیری درخواست <ArrowLeft/></a><button type="button" className="link" onClick={again}>ثبت درخواست جدید</button></div>
}
