import React,{useEffect,useMemo,useState} from 'react'
import {ArrowLeft,ArrowRight,ArrowUpLeft,ArrowDownLeft,ArrowUpDown,ArrowDown,ArrowLeftRight,ChevronLeft,ChevronDown,ChevronRight,ClipboardList,PackageOpen,FileText,Check,Plus,X,Mouse,Factory,Boxes,HandCoins,Search,Play,Scale,Lightbulb,PackageCheck,LayoutGrid,Rows3,SlidersHorizontal,Ruler,MessagesSquare,Paperclip,Fullscreen,DraftingCompass,HelpCircle,Info,CheckCircle2,PanelTop,PhoneCall,ListFilter,Settings2,Sparkles,FileDown,MessageSquareMore,Truck,Box,Send} from 'lucide-react'
import {Art,s,site,products,posts,fa,normalize,More,Title,Modal,CTA,Crumbs,FAQ,Eyebrow,path,params,groupNames,watts,wattsLabel,quoteUrl,Empty,promo} from './common'
const families=['حبابی','استوانه‌ای','شمعی','هالوژنی','سرپیچ فلزی']
const ordered=[...new Set([...families.filter(f=>groupNames.includes(f)),...groupNames])]
const groupLink=f=>'/catalog?group='+encodeURIComponent(f)
function Hero(){
 const [index,show]=useState(0),[point,toggle]=useState(-1)
 const slides=[
  [s.tagline,s.accent,s.heroText,'assembly','/catalog','مشاهده محصولات'],
  ['قطعات مونتاژ','لامپ‌های استوانه‌ای','بدنه‌های ساده و پره‌دار را برای توان و ابعاد موردنظر خط تولید انتخاب کنید.','quote',groupLink('استوانه‌ای'),'مدل‌های استوانه‌ای'],
  ['از روی نمونه','قطعه را پیدا کنید','عکس نمونه، ابعاد دهانه و تیراژ را بفرستید تا نزدیک‌ترین گزینه را بررسی کنیم.','gauge','/contact?type=sample','ارسال مشخصات نمونه']
 ]
 const [title,accent,desc,pic,href,label]=slides[index]
 const next=n=>{show((index+n+slides.length)%slides.length);toggle(-1)}
 return <section className={'hero slide-'+index} aria-label="معرفی قطعات"><div className="hero-inside">
 <div key={pic} className="hero-art"><Art art={pic} fit={index?'slice':'meet'} alt="اجزای لامپ ال ای دی"/>
 {index===0&&['حباب پخش‌کنندهٔ نور','بدنهٔ پره‌دار','سرپیچ فلزی E27'].map((name,i)=><button key={i} className={'pin pin'+i} onClick={()=>toggle(point===i?-1:i)} aria-label={name} aria-expanded={point===i}>{point===i?<X/>:<Plus/>}{point===i&&<span>{name}</span>}</button>)}</div>
 <div className="wrap hero-content">
 <div className="hero-copy" key={index} aria-live="polite"><Eyebrow>{s.name}</Eyebrow><h1>{title}<strong>{accent}</strong></h1><p>{desc}</p>
 <div className="row"><a className="btn yellow" href={href}>{label}<ArrowLeft/></a><a href="/wholesale" className="btn outline"><FileText/>استعلام قیمت</a></div></div>
 <div className="hero-base"><a href="#families"><Mouse size={18}/><span>کشف محصولات</span></a><div className="pages"><button onClick={()=>next(1)} aria-label="اسلاید بعدی"><ArrowLeft/></button><button onClick={()=>next(-1)} aria-label="اسلاید قبلی"><ArrowRight/></button><b>0{index+1}</b><span><i style={{transform:'translateX('+index*100+'%)'}}/></span><small>03</small></div></div>
 </div></div></section>
}
function Features(){
 return <div className="wrap features">{[
  [Factory,'تولید بدنه و حباب','برای مدل‌های لامپ LED','/about'],[Boxes,'تأمین قطعات مونتاژ','از حباب رنگی تا سرپیچ فلزی','/catalog'],[DraftingCompass,'راهنمای فنی','انتخاب قطعه متناسب با نمونه','/guides'],[ClipboardList,'استعلام عمده','بر اساس مدل و تیراژ سفارش','/wholesale']
 ].map(([Icon,name,detail,url])=><a href={url} key={url}><Icon/><div><b>{name}</b><small>{detail}</small></div></a>)}</div>
}
function Families(){
 return <section className="wrap block families" id="families"><Title caption="کاتالوگ قطعات روشنایی" action={<More href="/catalog">مشاهده همه محصولات</More>}>خانواده‌های محصول</Title>
 <div className="families-grid">{ordered.map(f=>{
 const items=products.filter(p=>p.family===f),powers=[...new Set(items.flatMap(watts))].sort((a,b)=>a-b)
 const txt=powers.length===0?items.map(p=>p.base).join(' و '):fa(powers[0]+(powers.length>1?' تا '+powers.at(-1):'')+' وات')
 return <a className="family" href={groupLink(f)} key={f}><Art art={items[0].image} alt={f}/><div><div><h3>{f}</h3><span>{txt}</span></div><i><ArrowUpLeft/></i></div></a>})}</div></section>
}
function Story(){
 const [slide,open]=useState(-1)
 const pics=[['factory','خط تولید بدنهٔ لامپ'],['gauge','کنترل ابعاد و تطبیق نمونه'],['parts','قطعات آمادهٔ مونتاژ']]
 const title=site.hasFilm?'فیلم خط تولید':'تصاویر خط تولید'
 return <section className="soft"><div className="wrap story block"><button aria-label={'نمایش '+title} className="story-pic" onClick={()=>open(0)}><Art art="factory" alt="خط تولید بدنه لامپ"/><i><Play fill="currentColor"/></i><b>{title}</b></button>
 <div><Eyebrow>درباره {s.name}</Eyebrow><h2>{s.aboutTitle}</h2><p>{s.about}</p><More href="/about">بیشتر درباره ما</More></div></div>
 {slide>=0&&<Modal wide close={()=>open(-1)} title={site.hasFilm?title:pics[slide][1]}>{site.hasFilm
  ?<video src="/assets/factory.mp4" style={{width:'100%',maxHeight:'70vh'}} controls playsInline autoPlay/>
  :<><Art art={pics[slide][0]} className="gallery"/><div className="spread gallery-buttons"><button className="link" onClick={()=>open((slide+2)%3)}><ArrowRight/>قبلی</button><span>{fa(slide+1)} از ۳</span><button className="link" onClick={()=>open((slide+1)%3)}>بعدی<ArrowLeft/></button></div></>}</Modal>}</section>
}
export function Selector(){
 const choices=ordered.filter(g=>products.some(p=>p.family===g&&p.watts))
 const [family,setFamily]=useState(choices[0]),[power,pick]=useState('')
 const items=products.filter(p=>p.family===family),powers=[...new Set(items.flatMap(watts))].sort((a,b)=>a-b)
 const selected=power||(powers.includes('12')?'12':powers[0])
 const p=items.find(p=>watts(p).includes(selected))
 if(!p)return null
 return <section className="wrap block choose" id="select"><Title caption="راهنمای انتخاب" action={<More href="/catalog#compare">مقایسه مدل‌ها</More>}>برای چه لامپی قطعه می‌خواهید؟</Title>
 <div className="two"><div className="steps"><h4><em>۱</em>نوع لامپ را انتخاب کنید</h4>
 <div className="choices">{choices.map(g=><button key={g} aria-pressed={g===family} onClick={()=>{setFamily(g);pick('')}}>{g===family&&<Check/>}{g}</button>)}</div>
 <h4><em>۲</em>توان لامپ چند وات است؟</h4><div className="choices">{powers.map(w=><button key={w} aria-pressed={w===selected} onClick={()=>pick(w)}>{selected===w&&<Check/>}{fa(w)} وات</button>)}</div>
 <small><Info/>برای تطبیق نهایی، قطر برد و دهانه بدنه را هم بررسی کنید.</small></div>
 <div className="proposal" aria-live="polite"><div><span><CheckCircle2/>مدل پیشنهادی</span><h3>{p.title} {fa(selected)} وات</h3><p>پایه {p.base} · {p.family}</p><a href={quoteUrl(p,selected)} className="btn small">استعلام این مدل<ArrowLeft/></a></div><Art art={p.image} alt={p.title}/></div></div></section>
}
export function Articles({all=false}){
 return <section className="wrap block articles"><Title caption="دانش فنی">{all?'مقاله‌های راهنما':'راهنمای تولیدکنندگان'}</Title>
 <div>{posts.slice(0,all?undefined:3).map(p=><a key={p.slug} href={'/guides/'+p.slug}><Art art={p.image} alt={p.title}/><small>{p.category}</small><h3>{p.title}<ArrowUpLeft/></h3></a>)}</div>{!posts.length&&<Empty>مقاله‌ای منتشر نشده است.</Empty>}</section>
}
export function Home(){
 const color=products.find(p=>p.image==='color')
 return <><Hero/><Features/><Families/><Story/><Selector/>
 {color&&<section className="wrap color-banner"><Art art="banner"/><div><Eyebrow>مدل‌های رنگی</Eyebrow><h2>یک بدنه، چند رنگ نور</h2><p>بدنه و حباب رنگی برای لامپ‌های {wattsLabel(color)}</p><a className="btn light" href={'/product/'+color.slug}>مشاهده مدل‌های رنگی<ArrowLeft/></a></div></section>}
 <Articles/><CTA/></>
}
export function Comparison({items=products}){
 return <div className="table-box"><table className="specs"><thead><tr><th>مدل لامپ</th><th>توان‌های موجود</th><th>نوع پایه</th><th>هنگام سفارش بررسی کنید</th><th/></tr></thead><tbody>
 {items.map(p=><tr key={p.id}><td><a href={'/product/'+p.slug}><Art art={p.image}/>{p.title}</a></td><td>{p.watts?wattsLabel(p):'—'}</td><td>{p.base}</td><td>{p.watts?'قطر برد و دهانه بدنه':'نوع اتصال و قطر پایه'}</td><td><a aria-label={'استعلام '+p.title} className="round" href={quoteUrl(p)}><ArrowUpLeft/></a></td></tr>)}</tbody></table></div>
}
export function Cards({items,compare=[],toggle,add,list=false}){
 return <div className={'product-grid '+(list?'list':'')}>{items.map(p=><div key={p.id} className="product-card">
 <a href={'/product/'+p.slug}><Art art={p.image} alt={p.title}/><div><h3>{p.title}</h3><p>{wattsLabel(p)}</p></div></a>
 {add?<button type="button" className="round add" onClick={()=>add(p)} aria-label={'افزودن '+p.title}><Plus/></button>:<div><a href={'/product/'+p.slug}>مشخصات و استعلام<ArrowLeft/></a>{toggle&&<button aria-pressed={compare.includes(p.id)} onClick={()=>toggle(p.id)}>{compare.includes(p.id)?<Check/>:<ArrowLeftRight/>}مقایسه</button>}</div>}
 </div>)}</div>
}
export function Catalog(){
 const [q,setQ]=useState(params.get('q')||''),[group,setGroup]=useState(groupNames.includes(params.get('group'))?params.get('group'):'')
 const [power,pick]=useState(''),[base,setBase]=useState(''),[sort,setSort]=useState('default'),[list,setList]=useState(false),[filters,open]=useState(false)
 const [compare,update]=useState([]),[show,setShow]=useState(false)
 const reset=()=>{setQ('');setGroup('');pick('');setBase('');setSort('default');window.history.replaceState(null,'','/catalog')}
 let items=products.filter(p=>(!group||p.family===group)&&(!power||watts(p).includes(power))&&(!base||base===p.base)&&normalize([p.title,p.family,p.base,p.sku,p.watts].join(' ')).includes(normalize(q)))
 if(sort==='title')items.sort((a,b)=>a.title.localeCompare(b.title,'fa'))
 if(sort==='new')items.reverse()
 if(sort==='high')items.sort((a,b)=>Math.max(0,...watts(b))-Math.max(0,...watts(a)))
 const toggle=id=>{if(!compare.includes(id)&&compare.length>=3){setShow(true);return}update(compare.includes(id)?compare.filter(v=>v!==id):[...compare,id])}
 const selected=products.filter(p=>compare.includes(p.id))
 const powers=[...new Set(products.flatMap(watts))].sort((a,b)=>a-b)
 return <><section className="page-band catalog-band"><div className="wrap"><Crumbs title="محصولات"/><Eyebrow>قطعات روشنایی SKD</Eyebrow><h1>کاتالوگ محصولات</h1>
 <p>بدنه، حباب و سرپیچ مناسب خط مونتاژتان را بر اساس مدل و توان لامپ پیدا کنید.</p>
 <div className="row"><a href="#compare" className="more">جدول مقایسه مدل‌ها<ArrowDown/></a><a href="/wholesale" className="more">استعلام گروهی<ArrowUpLeft/></a></div></div><Art art="parts"/></section>
 <div className="wrap block catalog-wrap"><div className="catalog">
 <aside><div className="input-icon"><Search/><input placeholder="جستجوی قطعه، توان یا نوع پایه" aria-label="جستجوی محصولات" value={q} onChange={e=>setQ(e.target.value)}/></div>
 <button className="btn light mobile-filter" onClick={()=>open(!filters)}><SlidersHorizontal/>فیلتر محصولات<ChevronDown/></button>
 <div className={'filters '+(filters?'visible':'')}><div className="spread"><b><SlidersHorizontal/>فیلتر محصولات</b><button className="link" onClick={reset}>پاک‌سازی</button></div>
 <details open><summary>گروه محصول</summary>{['',...ordered].map(g=><button key={g} className="radio" aria-pressed={g===group} onClick={()=>setGroup(g===group?'':g)}><i>{g===group&&<Check/>}</i>{g||'همه محصولات'}<span>{fa(products.filter(p=>!g||p.family===g).length)}</span></button>)}</details>
 <details open><summary>توان لامپ</summary><div className="power-grid">{powers.map(w=><button key={w} aria-pressed={w===power} onClick={()=>pick(w===power?'':w)}>{fa(w)} وات</button>)}</div></details>
 <details open><summary>نوع پایه</summary>{[...new Set(products.map(p=>p.base))].map(b=><button className="radio" key={b} aria-pressed={b===base} onClick={()=>setBase(base===b?'':b)}><i>{base===b&&<Check/>}</i>{b}</button>)}</details></div>
 <div className="sample-box"><MessagesSquare/><strong>مدل قطعه را نمی‌دانید؟</strong><p>عکس یا مشخصات نمونه را برای راهنمایی بفرستید.</p><More href="/contact?type=sample">ارسال عکس نمونه</More></div></aside>
 <div className="results"><div className="sort"><span aria-live="polite">نمایش <b>{fa(items.length)}</b> گروه محصول</span><label><ListFilter/><select aria-label="مرتب‌سازی" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">ترتیب نمایش</option><option value="title">نام محصول</option><option value="new">جدیدترین</option><option value="high">بیشترین توان</option></select></label>
 <div><button aria-label="نمایش شبکه‌ای" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid/></button><button aria-label="نمایش فهرستی" aria-pressed={list} onClick={()=>setList(true)}><Rows3/></button></div></div>
 {items.length?<Cards items={items} compare={compare} toggle={toggle} list={list}/>:<Empty>برای این مشخصات محصولی پیدا نشد.<button className="link" onClick={reset}>نمایش همه محصولات</button></Empty>}</div></div>
 <div className="pack"><PackageCheck/><div><h3>سفارش‌های صادراتی</h3><p>برای بسته‌بندی سفارشی، تعداد قطعات و مشخصات کارتن را اعلام کنید.</p></div><a className="btn light" href="/wholesale">استعلام بسته‌بندی <ArrowLeft/></a></div>
 </div>
 <section className="soft" id="compare"><div className="wrap block"><Title caption="راهنمای انتخاب قطعه" action={<small>توان پایانی به مشخصات برد و بدنه بستگی دارد.</small>}>مقایسه مدل‌های لامپ</Title><Comparison items={ordered.map(g=>products.find(p=>p.family===g))}/></div></section>
 <section className="wrap block two sample"><div><Eyebrow>تطبیق قطعه با نمونه</Eyebrow><h2>از روی نمونه انتخاب کنید</h2><p>اگر قطعه‌ای برای جایگزینی دارید، یک عکس از نمای روبه‌رو و یک عکس از کنار آن بفرستید. قطر دهانه و ارتفاع بدنه را هم بنویسید تا بتوانیم مدل مناسب را پیشنهاد کنیم.</p><a href="/contact?type=sample" className="btn"><Paperclip/>ارسال مشخصات نمونه</a></div><Art art="gauge" alt="اندازه‌گیری بدنه لامپ با کولیس"/></section>
 <CTA title="چند مدل را هم‌زمان می‌خواهید؟" subtitle="فهرست مدل‌ها و تیراژ هر کدام را برای واحد فروش ارسال کنید." label="استعلام گروهی"/>
 {!!compare.length&&<div className="compare-bar"><button className="btn small" onClick={()=>setShow(true)}>مقایسه {fa(compare.length)} مدل <ArrowLeftRight/></button><button className="icon-btn" onClick={()=>update([])} aria-label="پاک کردن مقایسه"><X/></button></div>}
 {show&&<Modal wide title="مقایسه مدل‌های انتخابی" close={()=>setShow(false)}><p>حداکثر ۳ مدل را هم‌زمان مقایسه کنید.</p><Comparison items={selected}/><div className="row">{selected.map(p=><button className="chip" key={p.id} onClick={()=>{toggle(p.id);if(compare.length===1)setShow(false)}}>{p.title}<X size={15}/></button>)}</div><a href={'/wholesale?models='+compare.join(',')} className="btn">استعلام مدل‌های انتخابی<ArrowLeft/></a></Modal>}</>
}
export function Detail({p}){
 const [w,set]=useState(watts(p)[0]),[zoom,show]=useState(false)
 return <><div className="wrap detail"><Crumbs parent={['/catalog','محصولات']} title={p.title}/><div className="two block"><div><Eyebrow>{p.family}</Eyebrow><h1>{p.title}</h1><p>{p.description}</p><div className="props"><span>کد محصول<b>{p.sku}</b></span><span>نوع پایه<b>{p.base}</b></span></div>
 {p.watts&&<><h4>انتخاب توان</h4><div className="choices">{watts(p).map(v=><button key={v} aria-pressed={v===w} onClick={()=>set(v)}>{fa(v)} وات</button>)}</div></>}
 <div className="row"><a href={quoteUrl(p,w)} className="btn"><ClipboardList/>استعلام این مدل</a><a href={groupLink(p.family)} className="btn alt">مدل‌های مشابه</a></div></div>
 <button className="zoom" onClick={()=>show(true)}><Art art={p.image} alt={p.title}/><i><Fullscreen/></i></button></div></div>
 <section className="soft"><div className="wrap block"><Title caption="تکمیل سفارش">قطعات پیشنهادی</Title><Cards items={products.filter(i=>i.id!==p.id).slice(0,3)}/></div></section>
 {zoom&&<Modal title={p.title} close={()=>show(false)}><Art className="big-pic" art={p.image}/></Modal>}<CTA/></>
}
