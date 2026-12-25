import React,{useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Header,Footer,CTA,Crumbs,products,posts,path,Empty} from './common'
import {Home,Catalog,Selector,Detail,Articles} from './store'
import {Wholesale,About,Contact,Reading,Track} from './forms'
import {Admin} from './admin'

function App(){
 useEffect(()=>{if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())},[])
 if(path==='/admin')return <Admin/>
 let view={
  '/':<Home/>, '/catalog':<Catalog/>, '/wholesale':<Wholesale/>, '/contact':<Contact/>, '/about':<About/>, '/privacy':<Reading/>, '/track':<Track/>,
  '/guides':<><div className="soft"><div className="wrap"><Crumbs title="راهنمای انتخاب"/></div><Selector/></div><Articles all/><CTA/></>
 }[path]
 if(!view){
  const product=products.find(p=>path==='/product/'+p.slug),post=posts.find(p=>path==='/guides/'+p.slug)
  view=product?<Detail p={product}/>:post?<Reading post={post}/>:<div className="wrap block"><Empty><h1>صفحه پیدا نشد</h1><a href="/" className="btn">بازگشت به خانه</a></Empty></div>
 }
 return <><a href="#main" className="skip">رفتن به محتوا</a><Header/><main id="main">{view}</main><Footer/></>
}
createRoot(document.getElementById('root')).render(<App/>)
