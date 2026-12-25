import React,{useEffect,useState} from 'react'
import {ArrowRight,ArrowUpLeft,Check,ClipboardList,Copy,Download,FileText,FolderOpen,Home,Inbox,KeyRound,LayoutDashboard,LogOut,MessageCircle,Package,Paperclip,Pencil,Plus,Printer,Save,Settings,Trash2,Upload,X,Search} from 'lucide-react'
import {api,getSession,Art,Brand,Modal,fa,typeNames,stateNames,dateOf,normalize,Empty,media,latin} from './common'
import {fieldData,ErrorMsg} from './forms'

export function Admin(){
 const [auth,setAuth]=useState(null),[error,err]=useState(''),[wait,busy]=useState(false)
 const [data,setData]=useState(null),[tab,select]=useState('overview'),[toast,notify]=useState('')
 const refresh=async()=>{try{const result=await api('admin');setData(result);setAuth(true)}catch(e){if(e.status===401)setAuth(false);else err(e.message)}}
 useEffect(()=>{getSession().then(d=>d.admin?refresh():setAuth(false)).catch(e=>err(e.message))},[])
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>notify(''),3200);return()=>clearTimeout(t)},[toast])
 const login=async e=>{e.preventDefault();busy(true);err('');try{await api('login',fieldData(e.currentTarget));await refresh()}catch(e){err(e.message)}finally{busy(false)}}
 const logout=async()=>{try{await api('logout',{});location.assign('/admin')}catch(e){err(e.message)}}
 const actions={data,notify,refresh,go:select}
 if(!auth||!data)return <section className="login-screen"><div className="form-card"><Brand/>{auth===false?<form onSubmit={login}><h1>ورود به پنل مدیریت</h1><label>نام کاربری<input dir="ltr" name="username" required autoComplete="username"/></label><label>رمز عبور<input required type="password" dir="ltr" name="password" autoComplete="current-password"/></label><ErrorMsg message={error}/><button className="btn full" disabled={wait}>ورود به پنل<ArrowRight/></button></form>:error||'در حال بارگیری…'}<a className="more" href="/">بازگشت به سایت<ArrowUpLeft/></a></div></section>
 const tabs={overview:[LayoutDashboard,'پیشخوان'],leads:[Inbox,'درخواست‌ها'],products:[Package,'محصولات'],posts:[FileText,'مقالات'],settings:[Settings,'تنظیمات سایت'],password:[KeyRound,'تغییر رمز']}
 return <div className="panel"><aside><Brand/><nav>{Object.entries(tabs).map(([k,[Icon,label]])=><button key={k} className={tab===k?'active':''} onClick={()=>select(k)}><Icon/>{label}</button>)}</nav><button onClick={logout}><LogOut/>خروج از حساب</button></aside>
 <main><div className="spread"><h1>{tabs[tab][1]}</h1><a className="more" href="/" target="_blank" rel="noreferrer">مشاهده سایت<ArrowUpLeft/></a></div>
 <ErrorMsg message={error}/>{toast&&<div className="toast" role="status"><Check/>{toast}</div>}
 {tab==='overview'&&<div className="metrics">{[[data.leads.filter(l=>l.status==='new').length,'درخواست جدید','leads'],[data.leads.length,'کل درخواست‌ها','leads'],[data.products.filter(p=>p.active).length,'محصول فعال','products'],[data.posts.filter(p=>p.active).length,'مقاله منتشرشده','posts']].map(([n,t,k])=><button onClick={()=>select(k)} key={t}><span>{t}</span><b>{fa(n)}</b></button>)}</div>}
 {(tab==='overview'||tab==='leads')&&<Requests {...actions} short={tab==='overview'} key={tab}/>}
 {['products','posts'].includes(tab)&&<Manage {...actions} kind={tab} key={tab}/>}
 {tab==='settings'&&<Config {...actions}/>}
 {tab==='password'&&<Passwords {...actions}/>}</main></div>
}
function csv(rows){
 const cell=x=>'"'+(/^[\s]*[=+@-]/.test(String(x))?"'":'')+String(x??'').replaceAll('"','""')+'"'
 const data=[['کد','نام','تلفن','نوع','تاریخ','وضعیت','مدل‌ها','توضیحات','پاسخ'],...rows.map(r=>[r.code,r.name,r.phone,typeNames[r.kind],dateOf(r.created),stateNames[r.status],r.items.map(lineText).join(' | '),r.description,r.reply])]
 const url=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='TPP-requests.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const lineText=x=>x.title+(x.watts?' '+fa(x.watts)+' وات':'')+' / '+x.base+' / '+fa(x.qty)+' عدد'
function Requests({data,notify,refresh,short,go}){
 const [entry,open]=useState(null),[q,set]=useState(''),[filter,pick]=useState(''),[error,err]=useState(''),[busy,wait]=useState(false)
 const list=short?data.leads.slice(0,6):data.leads.filter(r=>(!filter||filter===r.status)&&normalize([r.name,r.code,r.phone,typeNames[r.kind],r.items.map(lineText)].join(' ')).includes(normalize(q)))
 const submit=async e=>{e.preventDefault();wait(true);try{await api('admin/lead',{id:entry.id,...fieldData(e.currentTarget)});open(null);await refresh();notify('وضعیت درخواست ذخیره شد.')}catch(e){err(e.message)}finally{wait(false)}}
 return <div className="admin-card">{short?<div className="spread"><h3>آخرین درخواست‌ها</h3><button className="link" onClick={()=>go('leads')}>همه درخواست‌ها</button></div>:<div className="toolbar"><input placeholder="نام، تلفن یا کد پیگیری" value={q} onChange={e=>set(e.target.value)}/><select aria-label="فیلتر وضعیت" value={filter} onChange={e=>pick(e.target.value)}><option value="">همه وضعیت‌ها</option>{Object.entries(stateNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><button className="btn alt" onClick={()=>csv(list)}><Download/>خروجی CSV</button><button className="link" onClick={refresh}>به‌روزرسانی</button></div>}
 {!list.length?<Empty>درخواستی برای نمایش وجود ندارد.</Empty>:<div className="table-box"><table><thead><tr>{['نام و شماره','درخواست','کد پیگیری','زمان ثبت','وضعیت',''].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{list.map(r=><tr key={r.id}><td><b>{r.name}</b><small>{fa(r.phone)}</small></td><td>{typeNames[r.kind]}</td><td>{r.code}</td><td>{dateOf(r.created)}</td><td><span className={'badge '+r.status}>{stateNames[r.status]}</span></td><td><button className="link" onClick={()=>{err('');open(r)}}>بررسی</button></td></tr>)}</tbody></table></div>}
 {entry&&<Modal wide title={typeNames[entry.kind]+' · '+entry.code} close={()=>open(null)}><form className="admin-form" onSubmit={submit}><div className="spread"><b>{entry.name} · <a href={'tel:'+entry.phone}>{fa(entry.phone)}</a></b><small>{dateOf(entry.created)}</small></div>
 <div>{entry.items.map((x,i)=><p key={i}>{x.sku} — {lineText(x)}</p>)}<p className="pre">{entry.description}</p></div>
 {entry.attachment&&<a href={'/api/files/'+entry.attachment} download className="more"><Paperclip/>دریافت پیوست</a>}
 <label>وضعیت<select name="status" defaultValue={entry.status}>{Object.entries(stateNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label>پاسخ قابل مشاهده برای مشتری<textarea name="reply" defaultValue={entry.reply} rows="4" maxLength="3000"/></label>
 <label>یادداشت داخلی<textarea name="note" defaultValue={entry.note} rows="2" maxLength="3000"/></label>
 <ErrorMsg message={error}/><button disabled={busy} className="btn"><Save/>ذخیره وضعیت</button></form></Modal>}
 </div>
}
const names={white:'حبابی',ribbed:'پره‌دار',cylinder:'استوانه‌ای',candle:'شمعی',flame:'اشکی',color:'رنگی',spot:'هالوژنی',e14:'فلزی E14',e27:'فلزی E27',gauge:'اندازه‌گیری',metal:'سرپیچ',parts:'قطعات',factory:'کارخانه',assembly:'اجزای لامپ'}
function Manage({data,notify,refresh,kind}){
 const prod=kind==='products',name=prod?'محصول':'مقاله'
 const [draft,set]=useState(null),[q,search]=useState(''),[error,err]=useState(''),[busy,wait]=useState(false)
 const list=data[kind].filter(p=>normalize([p.title,p.family,p.category,p.slug,p.sku].join(' ')).includes(normalize(q)))
 const open=p=>{err('');set(p)}
 const upload=async e=>{const file=e.target.files[0];if(!file)return;err('');wait(true);try{const res=await api('admin/image',{},file);set(d=>({...d,image:res.key}))}catch(e){err(e.message)}finally{wait(false)}}
 const save=async e=>{e.preventDefault();const d=fieldData(e.currentTarget);err('');wait(true);try{await api('admin/save',{...draft,...d,kind,active:d.active==='on'});set(null);await refresh();notify(name+' ذخیره شد.')}catch(e){err(e.message)}finally{wait(false)}}
 const remove=async p=>{if(!confirm('«'+p.title+'» حذف شود؟'))return;try{await api('admin/delete',{kind,id:p.id});await refresh();notify('حذف شد.')}catch(e){err(e.message)}}
 return <div className="admin-card"><div className="toolbar"><input value={q} onChange={e=>search(e.target.value)} placeholder={'جستجوی '+name}/><button className="btn" onClick={()=>open({image:prod?'white':'parts',active:true})}><Plus/>افزودن {name}</button></div>
 {!draft&&<ErrorMsg message={error}/>}<div className="table-box"><table><thead><tr><th>تصویر</th><th>عنوان</th><th>گروه</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>
 {list.map(p=><tr key={p.id}><td><Art art={p.image}/></td><td><b>{p.title}</b><small dir="ltr">{p.slug}</small></td><td>{p.family||p.category}</td><td>{p.active?'فعال':'پیش‌نویس'}</td><td><div className="row"><button className="link" onClick={()=>open(p)}><Pencil/>ویرایش</button><button className="icon-btn danger" onClick={()=>remove(p)} aria-label={'حذف '+p.title}><Trash2/></button></div></td></tr>)}</tbody></table></div>
 {!list.length&&<Empty>موردی پیدا نشد.</Empty>}
 {draft&&<Modal wide title={(draft.id?'ویرایش ':'افزودن ')+name} close={()=>open(null)}><form className="admin-form" onSubmit={save}>
 <div className="form-pair"><label>عنوان<input name="title" defaultValue={draft.title} required/></label><label>شناسه نشانی انگلیسی<input name="slug" pattern="[a-z0-9]+(?:\x2D[a-z0-9]+)*" dir="ltr" defaultValue={draft.slug} required/></label></div>
 {prod?<><div className="form-pair"><label>گروه محصول<input name="family" defaultValue={draft.family} list="groups" required/><datalist id="groups">{[...new Set(data.products.map(p=>p.family))].map(f=><option key={f} value={f}/>)}</datalist></label><label>کد قطعه<input name="sku" dir="ltr" defaultValue={draft.sku} required/></label></div><div className="form-pair"><label>توان‌ها، با ویرگول<input name="watts" defaultValue={draft.watts} placeholder="۹،۱۲،۱۵"/></label><label>پایه<input name="base" defaultValue={draft.base} required/></label></div></>:<label>دسته‌بندی<input name="category" required defaultValue={draft.category}/></label>}
 <label>{prod?'شرح محصول':'متن مقاله'}<textarea rows={prod?4:8} required name={prod?'description':'body'} defaultValue={draft.description||draft.body}/></label>
 <div className="image-entry"><Art art={draft.image}/><div><label>تصویر<select value={draft.image} onChange={e=>set({...draft,image:e.target.value})}>{!names[draft.image]&&<option value={draft.image}>تصویر بارگذاری‌شده</option>}{Object.entries(names).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className="attach"><Upload/>بارگذاری عکس جدید<input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={upload}/></label></div></div>
 <label className="checkbox"><input type="checkbox" name="active" defaultChecked={draft.active}/>نمایش در سایت</label><ErrorMsg message={error}/><button disabled={busy} className="btn"><Save/>ذخیره {name}</button></form></Modal>}</div>
}
function Config({data,refresh,notify}){
 const [faq,set]=useState(data.settings.faq),[error,err]=useState('')
 const save=async e=>{e.preventDefault();err('');try{await api('admin/save',{...fieldData(e.currentTarget),kind:'settings',faq});await refresh();notify('تنظیمات ذخیره شد.')}catch(e){err(e.message)}}
 return <form className="admin-card admin-form" onSubmit={save}><h3>اطلاعات شرکت و صفحه اصلی</h3><div className="admin-grid">{Object.entries({name:'نام شرکت',phone:'شماره تماس',email:'ایمیل',hours:'ساعت کاری',address:'آدرس',tagline:'تیتر صفحه اصلی',accent:'سطر رنگی تیتر',heroText:'توضیح بنر',aboutTitle:'تیتر معرفی'}).map(([k,v])=><label key={k}>{v}<input name={k} defaultValue={data.settings[k]} type={k==='email'?'email':'text'} required={!['phone','email','hours','address'].includes(k)}/></label>)}</div><label>درباره شرکت<textarea rows="4" name="about" defaultValue={data.settings.about} required/></label>
 <h3>سؤالات متداول</h3>{faq.map((f,i)=><div className="faq-edit" key={i}>{[0,1].map(n=><input key={n} aria-label={n?'پاسخ':'پرسش'} placeholder={n?'پاسخ':'پرسش'} value={f[n]} required onChange={e=>set(faq.map((x,j)=>i===j?x.map((a,b)=>b===n?e.target.value:a):x))}/>)}<button type="button" className="icon-btn danger" aria-label="حذف پرسش" onClick={()=>set(faq.filter((_,k)=>k!==i))}><Trash2/></button></div>)}
 <button type="button" className="link" onClick={()=>set([...faq,['','']])}><Plus/>افزودن پرسش</button>
 <ErrorMsg message={error}/><button className="btn"><Save/>ذخیره تنظیمات</button></form>
}
function Passwords({notify}){
 const [error,err]=useState('')
 const submit=async e=>{e.preventDefault();const form=e.currentTarget,d=fieldData(form);if(d.repeat!==d.password){err('رمزها یکسان نیستند.');return}try{await api('admin/password',d);err('');form.reset();notify('رمز جدید ثبت شد.')}catch(e){err(e.message)}}
 return <form className="admin-card admin-form narrow" onSubmit={submit}>{Object.entries({old:'رمز فعلی',password:'رمز جدید، حداقل ۱۲ نویسه',repeat:'تکرار رمز جدید'}).map(([k,v])=><label key={k}>{v}<input dir="ltr" required autoComplete={k==='old'?'current-password':'new-password'} type="password" name={k}/></label>)}<ErrorMsg message={error}/><button className="btn">تغییر رمز</button></form>
}
