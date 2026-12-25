import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowUp,ArrowUpLeft,ArrowLeftRight,ChevronLeft,ClipboardList,Check,Plus,X,MessageSquare,FileCheck2,Truck,FileText,Paperclip,UserRound,Phone,MapPin,Mail,Clock3,Smartphone,Info,Fullscreen,Send,History,Headphones,Download} from 'lucide-react'
import {Art,s,products,posts,fa,latin,More,Title,Modal,CTA,Crumbs,FAQ,Eyebrow,params,watts,wattsLabel,stateNames,readCart,saveCart,api,Saved,dateOf,promo} from './common'
import {Cards} from './store'

export function fieldData(form){return Object.fromEntries(new FormData(form))}
export const ErrorMsg=({message})=>message?<p className="notice error" role="alert">{message}</p>:null
function Customer(){
 return <><div className="form-pair"><label>نام و نام خانوادگی <b>*</b><span className="input-icon"><UserRound/><input name="name" autoComplete="name" required maxLength={100} placeholder="نام شما"/></span></label>
 <label>شماره همراه <b>*</b><span className="input-icon"><Smartphone/><input type="tel" dir="ltr" name="phone" required autoComplete="tel" maxLength={20} placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"/></span></label></div>
 <input aria-hidden="true" tabIndex="-1" autoComplete="off" className="trap" name="website"/></>
}
function Attachment(){
 const [name,set]=useState('')
 return <label className="attach"><Paperclip/><span>{name||'پیوست عکس نمونه یا فهرست قطعات'}</span><small>{name?'تغییر فایل':'اختیاری'}</small><input type="file" name="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={e=>set(e.target.files[0]?.name||'')}/></label>
}
function useRequest(){
 const [code,setCode]=useState(''),[error,err]=useState(''),[wait,busy]=useState(false)
 const send=async(e,kind,items=[])=>{
   e.preventDefault()
   if(wait)return
   const data=fieldData(e.currentTarget),file=data.file?.size?data.file:null
   delete data.file
   if(file?.size>5*1024*1024){err('حجم پیوست باید حداکثر ۵ مگابایت باشد.');return}
   busy(true);err('')
   try{const r=await api('request',{...data,kind,items},file);setCode(r.code);if(kind==='quote')saveCart([])}
   catch(error){err(error.message)}finally{busy(false)}
 }
 return {wait,send,code,setCode,error}
}
const item=(p,power='')=>({id:p.id,watts:watts(p).includes(power)?power:watts(p)[0]||'',qty:''})
function selected(){
 const models=(params.get('models')||'').split(',').map(Number)
 const list=products.filter(p=>models.includes(p.id))
 if(list.length)return list.map(p=>item(p))
 const p=products.find(p=>p.id===Number(params.get('product')))
 if(p)return [item(p,params.get('w'))]
 const current=readCart()
 if(current.length)return current.map(i=>({...item(products.find(p=>p.id===Number(i.id)),i.watts),qty:i.qty}))
 return [item(products[0],'12')]
}
export function Wholesale(){
 if(!products.length)return <Contact/>
 return <Quote/>
}
function Quote(){
 const [lines,setLines]=useState(selected),[zoom,show]=useState(false)
 const {wait,code,setCode,send,error}=useRequest()
 const add=p=>{
   if(lines.length>=20)return
   setLines([...lines,item(p||products.find(x=>!lines.some(i=>i.id===x.id))||products[0])])
   setCode('')
   document.getElementById('form').scrollIntoView()
 }
 const change=(i,data)=>setLines(lines.map((x,j)=>i===j?{...x,...data}:x))
 const chosen=products.find(p=>p.id===lines[0].id)||products[0]
 useEffect(()=>{if(!code)saveCart(lines)},[lines,code])
 const again=()=>{setLines([item(products[0])]);setCode('')}
 const recommended=products.filter(p=>!lines.some(i=>i.id===p.id)).sort((a,b)=>['e27','ribbed','color','candle'].includes(a.slug)?-1:0).slice(0,4)
 return <><section className="wholesale"><div className="wrap">
 <div className="wholesale-head"><Crumbs title="استعلام قیمت عمده"/><Eyebrow>ویژه تولیدکنندگان روشنایی</Eyebrow><h1>استعلام قیمت عمده<strong>قطعات لامپ LED</strong></h1>
 <p>مدل و تعداد قطعات را بفرستید تا قیمت و زمان تحویل سفارش را با واحد فروش بررسی کنید.</p><Art art="quote" className="wholesale-art" alt="قطعات بدنه، برد و سرپیچ لامپ"/></div>
 <div className="form-card" id="form">{code?<Saved code={code} again={again}/>:<form onSubmit={e=>send(e,'quote',lines)}>
 <div className="spread"><h2>درخواست پیش‌فاکتور</h2><i className="bubble"><ClipboardList/></i></div>
 {lines.map((l,i)=>{const p=products.find(x=>x.id===l.id),ww=watts(p);return <div className="form-line" key={i}>
 <div className="spread"><label htmlFor={'model'+i}>گروه محصول {lines.length>1?fa(i+1):''} <b>*</b></label>{lines.length>1&&<button type="button" className="link remove" onClick={()=>setLines(lines.filter((x,k)=>k!==i))}><X/> حذف</button>}</div>
 <select id={'model'+i} value={l.id} required onChange={e=>change(i,{...item(products.find(x=>x.id===+e.target.value)),qty:l.qty})}>{products.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select>
 <div className="form-pair"><label>{ww.length?'توان لامپ':'نوع پایه'}{ww.length?<select value={l.watts} onChange={e=>change(i,{watts:e.target.value})}>{ww.map(w=><option key={w} value={w}>{fa(w)} وات</option>)}</select>:<input disabled value={p.base}/>}</label>
 <label>تعداد موردنیاز <b>*</b><span className="units"><input inputMode="numeric" name={'qty'+i} pattern="[0-9۰-۹٠-٩]+" required placeholder="مثلاً ۱۰۰۰" value={fa(l.qty)} maxLength={8} onChange={e=>change(i,{qty:latin(e.target.value)})}/><small>عدد</small></span></label></div></div>})}
 {lines.length<20&&<button className="link add-line" type="button" onClick={()=>add()}><Plus/> افزودن محصول دیگر</button>}
 <Customer/><label>توضیحات تکمیلی<textarea name="description" rows={3} maxLength="3000" placeholder="نوع سرپیچ، نام شرکت، زمان تحویل یا رنگ موردنظر"/></label>
 <Attachment/><ErrorMsg message={error}/>
 <button disabled={wait} className="btn full" type="submit">{wait?'در حال ثبت…':'ارسال درخواست قیمت'}<ArrowLeft/></button>
 <small className="tiny"><Info/>ارسال این فرم به معنی ثبت سفارش قطعی نیست.</small></form>}</div>
 </div></section>
 <section className="wrap block workflow"><Title caption="روند همکاری">از استعلام تا پیش‌فاکتور</Title><div>{[[ClipboardList,'ارسال مشخصات','مدل، توان و تعداد قطعه را بنویسید یا فهرست سفارش را پیوست کنید.'],[Truck,'بررسی با کارشناس','واحد فروش برای تطبیق قطعات و هماهنگی زمان تحویل با شما تماس می‌گیرد.'],[FileCheck2,'دریافت پیش‌فاکتور','قیمت هر قطعه، مبلغ کل و شرایط تحویل را پیش از تأیید سفارش بررسی کنید.']].map(([Icon,t,d],i)=><div key={t}><span><Icon/><em>{fa(i+1)}</em></span><h3>{t}</h3><p>{d}</p></div>)}</div></section>
 <section className="soft"><div className="wrap block two current"><button className="zoom" onClick={()=>show(true)}><Art art={chosen.image} alt={chosen.title}/><i><Fullscreen/></i></button><div><Eyebrow>انتخاب شما</Eyebrow><h2>{chosen.title} {lines[0].watts?fa(lines[0].watts)+' وات':''}</h2><p>{chosen.description}</p>
 {[['گروه محصول',chosen.family],['پایه',chosen.base],['کد قطعه',chosen.sku],['مدل‌های قابل سفارش',wattsLabel(chosen)]].map(([k,v])=><div key={k} className="spread prop"><span>{k}</span><b>{v}</b></div>)}
 <div className="row"><a className="btn light" href="/catalog"><ArrowLeftRight/>تغییر مدل انتخابی</a><a href="#form" className="more">بازگشت به فرم<ArrowUp/></a></div></div></div></section>
 {!!recommended.length&&<div className="wrap block recommended"><Title caption="تکمیل سفارش" action={<More href="/catalog">مشاهده کاتالوگ</More>}>به چه قطعات دیگری نیاز دارید؟</Title><Cards items={recommended} add={add}/></div>}<FAQ/>
 <CTA title="برای انتخاب قطعه راهنمایی می‌خواهید؟" subtitle="درخواست تماس بفرستید تا مشخصات نمونه را با کارشناس فروش بررسی کنید." href="/contact?type=callback" label="درخواست تماس"/>
 {zoom&&<Modal close={()=>show(false)} title={chosen.title}><Art art={chosen.image} className="big-pic"/></Modal>}</>
}
export function Contact(){
 const types={contact:'تماس با ما',callback:'درخواست تماس',sample:'ارسال عکس نمونه'}
 const type=Object.hasOwn(types,params.get('type'))?params.get('type'):'contact'
 const {wait,code,setCode,send,error}=useRequest()
 return <section className="soft"><div className="wrap"><Crumbs title={types[type]}/><div className="block two contact">
 <div><Eyebrow>ارتباط با فروش</Eyebrow><h1>{types[type]}</h1><p>{type==='sample'?'برای شناسایی قطعه، عکس نمونه و ابعاد آن را بفرستید.':'برای مشاوره خرید، مشخصات خط تولید یا پرسش خود را بنویسید. پاسخ را با کد پیگیری هم می‌توانید ببینید.'}</p>
 <div className="contacts">{s.phone&&<a href={'tel:'+latin(s.phone)}><Phone/><bdi>{s.phone}</bdi></a>}{s.email&&<a href={'mailto:'+s.email}><Mail/>{s.email}</a>}{s.address&&<div><MapPin/>{s.address}</div>}{s.hours&&<div><Clock3/>{s.hours}</div>}</div>
 <div className="contact-links">{Object.entries(types).filter(([k])=>k!==type).map(([k,t])=><More key={k} href={'/contact?type='+k}>{t}</More>)}<More href="/track">پیگیری درخواست قبلی</More></div></div>
 <div className="form-card">{code?<Saved code={code} again={()=>setCode('')}/>:<form onSubmit={e=>send(e,type)}><h2>{type==='callback'?'هماهنگی تماس':'ارسال پیام'}</h2><Customer/><label>{type==='contact'?'متن پیام *':'توضیحات'}<textarea rows="5" required={type==='contact'} name="description" maxLength="3000" placeholder={type==='callback'?'زمان مناسب تماس':'جزئیات درخواست شما'}/></label><Attachment/><small>تصویر یا PDF تا ۵ مگابایت</small><ErrorMsg message={error}/><button disabled={wait} className="btn full">{wait?'در حال ثبت…':'ثبت درخواست'}<Send/></button></form>}</div></div></div></section>
}
export function Track(){
 const [r,set]=useState(null),[err,error]=useState(''),[busy,wait]=useState(false)
 const submit=async e=>{e.preventDefault();error('');wait(true);set(null);try{set(await api('track',fieldData(e.currentTarget)))}catch(e){error(e.message)}finally{wait(false)}}
 return <div className="soft"><section className="wrap block center-page"><div className="form-card"><form onSubmit={submit}><div className="spread"><h1>پیگیری درخواست</h1><History/></div>
 <label>کد پیگیری<input required dir="ltr" name="code" defaultValue={params.get('code')||''}/></label><label>شماره همراه ثبت‌شده<input required dir="ltr" type="tel" name="phone"/></label><button className="btn full" disabled={busy}>نمایش نتیجه<ArrowLeft/></button></form>
 <ErrorMsg message={err}/>{r&&<div className="track-result" role="status"><b>{stateNames[r.status]}</b><small>{dateOf(r.created)}</small><p>{r.reply||'پاسخ واحد فروش در همین بخش نمایش داده می‌شود.'}</p></div>}</div></section></div>
}
export function About(){return <><div className="wrap"><Crumbs title="درباره ما"/><div className="two block about"><div><Eyebrow>{s.name}</Eyebrow><h1>{s.aboutTitle}</h1><p>{s.about}</p><a className="btn" href="/contact">ارتباط با ما <ArrowLeft/></a></div><Art art="factory" alt="تولید قطعات روشنایی"/></div></div><div className="soft"><div className="wrap block two about"><Art art="parts"/><div><Eyebrow>خانواده محصولات</Eyebrow><h2>قطعات متناسب با خط مونتاژ شما</h2><p>برای مقایسه مدل‌ها و توان‌های موجود کاتالوگ را ببینید یا عکس قطعه فعلی را برای بررسی بفرستید.</p><div className="row"><a href="/catalog" className="btn">مشاهده کاتالوگ</a><a className="more" download href={promo}><Download/>پوستر معرفی</a></div></div></div></div><CTA/></>}
export function Reading({post}){
 return <><article className="wrap reading"><Crumbs title={post?.title||'حریم خصوصی'} parent={post?['/guides','راهنمای انتخاب']:null}/><Eyebrow>{post?.category||s.name}</Eyebrow><h1>{post?.title||'حریم خصوصی'}</h1>
 {post?<><Art art={post.image} alt={post.title}/><p>{post.body}</p><More href="/guides">مقاله‌های دیگر</More></>:<><p>نام، شماره همراه، توضیحات، فهرست اقلام و پیوست‌های ارسالی برای بررسی درخواست، هماهنگی فروش و پاسخ‌گویی ذخیره می‌شوند. کد پیگیری و شماره خود را در اختیار دیگران نگذارید. از ارسال مدارک هویتی و اطلاعات بانکی خودداری کنید.</p><p>برای حفظ نشست و جلوگیری از ثبت ناخواسته، سایت از کوکی ضروری استفاده می‌کند. ردیف‌های انتخاب‌شدهٔ فرم عمده روی همین مرورگر ذخیره می‌شوند. درخواست اصلاح یا حذف اطلاعات را از طریق فرم تماس ارسال کنید.</p><More href="/contact">فرم تماس</More></>}</article><CTA/></>
}
