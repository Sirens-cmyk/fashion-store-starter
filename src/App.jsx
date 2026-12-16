import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import ClientStores from './ClientStores.jsx';
import TenantStorefront from './TenantStorefront.jsx';
import TenantAdmin from './TenantAdmin.jsx';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
const BUCKET = 'nemara-studio-media';
const supabase = SUPABASE_URL && SUPABASE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const stores = [
{id:'home',name:'دکوراسیون منزل',brand:'HOME HAVEN',title:'خانه‌ات را با سلیقه خودت بساز',desc:'مبلمان، نورپردازی و جزئیات دکوراتیو برای فضایی گرم و دلنشین.',accent:'#5e6753',bg:'#f5f0e8',cats:['مبلمان','میز و صندلی','روشنایی','دکوراسیون','فرش'],products:['مبل راحتی','میز جلو مبلی','چراغ رومیزی','گلدان دکوراتیو']},
{id:'fashion',name:'پوشاک',brand:'AVENIR',title:'استایل ماندگار، انتخاب هوشمندانه',desc:'پوشاک زنانه و مردانه با طراحی مینیمال و انتخاب‌هایی برای هر روز.',accent:'#292d30',bg:'#f1f0ed',cats:['زنانه','مردانه','کودک','کفش','کیف','اکسسوری'],products:['مانتو و کت','پیراهن','شلوار','کیف دستی']},
{id:'bedding',name:'کالای خواب',brand:'DREAMNEST',title:'هر شب، تجربه‌ای از آرامش',desc:'لحاف، تشک، بالش و روتختی برای خوابی راحت و فضایی دلپذیر.',accent:'#536d65',bg:'#f2eee7',cats:['لحاف','روتختی','بالش','تشک','حوله'],products:['ست روتختی','لحاف چهارفصل','بالش طبی','تشک']},
{id:'digital',name:'کالای دیجیتال',brand:'NEMARA TECH',title:'هوشمندانه انتخاب کن',desc:'موبایل، لپ‌تاپ و لوازم جانبی با تجربه خریدی ساده و مطمئن.',accent:'#2464b3',bg:'#edf2fa',cats:['موبایل','لپ‌تاپ','هدفون','ساعت هوشمند','اسپیکر','کنسول'],products:['گوشی هوشمند','لپ‌تاپ','هدفون بی‌سیم','ساعت هوشمند']},
{id:'beauty',name:'آرایشی و بهداشتی',brand:'ELISA',title:'مراقبت روزانه، حس بهتر',desc:'محصولات مراقبت پوست، مو و زیبایی برای روتین شخصی شما.',accent:'#b52d69',bg:'#f8e9ed',cats:['آرایش صورت','مراقبت پوست','مراقبت مو','عطر و ادکلن','بهداشت شخصی'],products:['کرم مرطوب‌کننده','سرم پوستی','شامپو مراقبتی','عطر']},
{id:'auto',name:'قطعات و لوازم خودرو',brand:'CARPAT',title:'قطعه مناسب، مسیر مطمئن',desc:'قطعات، لوازم و تجهیزات خودرو با دسته‌بندی دقیق و دسترسی آسان.',accent:'#d65a28',bg:'#eeeeec',cats:['قطعات یدکی','لوازم جانبی','روغن و روانکار','سیستم ترمز','باتری'],products:['لنت ترمز','روغن موتور','فیلتر هوا','باتری خودرو']}
];
const benefits=['ارسال سریع','ضمانت کیفیت کالا','پرداخت امن','پشتیبانی آنلاین'];
const slotKey = (store, slot) => `${store}/${slot}`;

function Media({value,label,admin,onUpload,onRemove,busy}) {
  return <div className="media">
    {value ? <img src={value} alt={label}/> : <div className="empty"><b>＋</b><span>{label}</span><small>تصویر بارگذاری نشده</small></div>}
    {admin && <><label className="upload">{busy?'در حال بارگذاری…':value?'تعویض تصویر':'بارگذاری تصویر واقعی'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={onUpload}/></label>{value&&<button className="remove" disabled={busy} onClick={onRemove}>حذف</button>}</>}
  </div>;
}

function Login({onLogin,busy,error,configured}) {
  const [email,setEmail]=useState(''),[password,setPassword]=useState('');
  return <main className="login-wrap"><form className="login-card" onSubmit={e=>{e.preventDefault();onLogin(email,password)}}>
    <small>NEMARA PRIVATE STUDIO</small><h1>ورود مدیر نمارا</h1>
    <p>برای مدیریت و بارگذاری تصاویر فروشگاه‌های نمونه وارد حساب مدیر شوید.</p>
    {!configured&&<div className="error">اتصال Supabase هنوز تنظیم نشده است. ابتدا متغیرهای محیطی را مطابق فایل .env.example وارد کنید.</div>}
    <label>ایمیل مدیر<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
    <label>رمز عبور<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
    {error&&<div className="error">{error}</div>}
    <button className="login-button" disabled={busy||!configured}>{busy?'در حال ورود…':'ورود امن'}</button>
    <small className="privacy-note">فقط حساب‌هایی که در فهرست مدیران نمارا مجاز شده‌اند دسترسی خواهند داشت.</small>
  </form></main>;
}

function AdminStudio(){
  const [id,setId]=useState('digital');
  const [user,setUser]=useState(null);
  const [authorized,setAuthorized]=useState(false);
  const [authReady,setAuthReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const [authError,setAuthError]=useState('');
  const [notice,setNotice]=useState('');
  const [images,setImages]=useState({});
  const [cart,setCart]=useState([]);
  const [busySlot,setBusySlot]=useState('');
  const s=stores.find(x=>x.id===id)||stores[0];
  const imagesForStore=useMemo(()=>Object.fromEntries(Object.entries(images).filter(([k])=>k.startsWith(id+'/'))),[images]);

  useEffect(()=>{
    if(!supabase){setAuthReady(true);return;}
    let active=true;
    supabase.auth.getSession().then(async ({data})=>{
      if(!active)return;
      if(data.session) await verifyAdmin(data.session.user);
      else {setUser(null);setAuthorized(false);}
      setAuthReady(true);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
      if(!active)return;
      if(!session){setUser(null);setAuthorized(false);setImages({});setAuthReady(true);}
      else {setUser(session.user);setAuthReady(true);}
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);

  async function verifyAdmin(authUser){
    if(!supabase||!authUser)return false;
    const {data,error}=await supabase.rpc('is_store_admin');
    if(error||data!==true){await supabase.auth.signOut();setAuthError('این حساب در فهرست مدیران فعال نمارا نیست.');setAuthorized(false);setUser(null);return false;}
    setUser(authUser);setAuthorized(true);setAuthError('');
    await loadImages(authUser.id);
    return true;
  }

  async function loadImages(userId){
    const next={};
    for(const store of stores){
      const {data:files,error}=await supabase.storage.from(BUCKET).list(userId+'/'+store.id,{limit:100});
      if(error) {setNotice('فضای خصوصی تصاویر هنوز آماده نیست یا دسترسی آن برقرار نشده است.');continue;}
      for(const file of files||[]){
        if(!file.name || file.name.startsWith('.'))continue;
        const slot=file.name;
        const path=userId+'/'+store.id+'/'+slot;
        const {data:signed,error:signedError}=await supabase.storage.from(BUCKET).createSignedUrl(path,3600);
        if(!signedError&&signed?.signedUrl)next[slotKey(store.id,slot)]=signed.signedUrl;
      }
    }
    setImages(next);
  }

  async function login(email,password){
    if(!supabase)return;
    setBusy(true);setAuthError('');
    const {data,error}=await supabase.auth.signInWithPassword({email,password});
    if(error){setAuthError('ورود انجام نشد؛ ایمیل و رمز عبور را بررسی کن.');setBusy(false);return;}
    await verifyAdmin(data.user);
    setBusy(false);
  }

  async function logout(){
    await supabase?.auth.signOut();
    setImages({});setCart([]);setNotice('');
  }

  async function upload(slot,file){
    if(!file||!user||!supabase)return;
    if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)){setNotice('فقط فایل JPG، PNG، WebP یا AVIF مجاز است.');return;}
    if(file.size>10*1024*1024){setNotice('حجم تصویر باید حداکثر ۱۰ مگابایت باشد.');return;}
    const path=user.id+'/'+id+'/'+slot;
    const k=slotKey(id,slot);
    setBusySlot(k);setNotice('');
    const {error}=await supabase.storage.from(BUCKET).upload(path,file,{upsert:true,contentType:file.type,cacheControl:'3600'});
    if(error){setNotice(error.message.includes('Bucket not found')?'فضای خصوصی nemara-studio-media هنوز در Supabase ساخته نشده است.': 'بارگذاری انجام نشد؛ تنظیمات فضای ذخیره‌سازی و دسترسی مدیر را بررسی کن.');setBusySlot('');return;}
    const {data:signed,error:signedError}=await supabase.storage.from(BUCKET).createSignedUrl(path,3600);
    if(signedError){setNotice('تصویر ذخیره شد اما ساخت لینک نمایش ناموفق بود.');}
    else setImages(v=>({...v,[k]:signed.signedUrl}));
    setBusySlot('');
    setNotice('تصویر با موفقیت در فضای خصوصی نمارا ذخیره شد.');
  }

  async function remove(slot){
    if(!user||!supabase)return;
    const path=user.id+'/'+id+'/'+slot,k=slotKey(id,slot);
    setBusySlot(k);setNotice('');
    const {error}=await supabase.storage.from(BUCKET).remove([path]);
    if(error){setNotice('حذف تصویر انجام نشد؛ دسترسی مدیر را بررسی کن.');setBusySlot('');return;}
    setImages(v=>{const n={...v};delete n[k];return n;});
    setBusySlot('');setNotice('تصویر از فضای خصوصی حذف شد.');
  }

  if(!authReady)return <div className="loading">در حال بررسی نشست مدیر…</div>;
  if(!authorized)return <Login onLogin={login} busy={busy} error={authError} configured={!!supabase}/>;

  return <div className="nemara" style={{'--accent':s.accent,'--surface':s.bg}}>
    <div className="studio"><b>استودیوی خصوصی نمارا</b><span>کتابخانه نمونه‌های فروشگاهی</span><button onClick={logout}>خروج مدیر</button></div><ClientStores supabase={supabase}/>
    <section className="library"><div className="libhead"><div><small>NEMARA PRIVATE STUDIO</small><h1>نمونه فروشگاه‌ها</h1></div><span className="admin-pill">مدیر وارد شده است</span></div><div className="tabs">{stores.map(x=><button className={id===x.id?'chosen':''} key={x.id} onClick={()=>{setId(x.id);setCart([]);setNotice('')}}>{x.name}</button>)}</div><p className="hint">تصاویر این نمونه‌ها خصوصی‌اند و فقط مدیر واردشده می‌تواند آن‌ها را بارگذاری، تعویض یا حذف کند.</p>{notice&&<p className="notice">{notice}</p>}</section>
    <header><div className="brand">{s.brand}<small>فروشگاه اینترنتی</small></div><nav><a href="#top">خانه</a><a href="#cats">دسته‌بندی‌ها</a><a href="#products">محصولات</a><a href="#footer">درباره ما</a></nav><button className="cart">سبد خرید ({cart.length})</button></header>
    <main id="top"><section className="hero"><div><small className="eyebrow">{s.name} / COLLECTION</small><h2>{s.title}</h2><p>{s.desc}</p><a href="#products">مشاهده مجموعه ←</a></div><Media value={images[slotKey(id,'hero')]} label="جایگاه تصویر اصلی فروشگاه" admin onUpload={e=>{upload('hero',e.target.files?.[0]);e.target.value='';}} onRemove={()=>remove('hero')} busy={busySlot===slotKey(id,'hero')}/></section>
    <div className="benefits">{benefits.map((x,i)=><span key={x}><b>{['↗','◇','▣','☏'][i]}</b>{x}</span>)}</div>
    <section className="section" id="cats"><div className="section-title"><div><small>EXPLORE COLLECTION</small><h2>دسته‌بندی محصولات</h2></div><span>انتخاب سریع از گروه‌های اصلی</span></div><div className="categories">{s.cats.map((x,i)=><div className="category" key={x}><b>{['◇','▤','✧','⌂','◈','○'][i%6]}</b><strong>{x}</strong><small>مشاهده محصولات</small></div>)}</div></section>
    <section className="section products" id="products"><div className="section-title"><div><small>CURATED FOR YOU</small><h2>محصولات منتخب</h2></div><span>تصاویر و قیمت‌ها توسط مدیر ثبت می‌شوند</span></div><div className="items">{s.products.map((p,i)=>{const slot='product-'+i,k=slotKey(id,slot);return <article key={p}><Media value={images[k]} label={'تصویر '+p} admin onUpload={e=>{upload(slot,e.target.files?.[0]);e.target.value='';}} onRemove={()=>remove(slot)} busy={busySlot===k}/><div className="info"><small>{s.name}</small><h3>{p}</h3><span>قیمت توسط مدیر ثبت می‌شود</span><button onClick={()=>setCart(v=>[...v,p])}>افزودن به سبد خرید +</button></div></article>})}</div></section></main>
    <footer id="footer"><b>{s.brand}</b><p>{s.desc}</p><small>قالب اختصاصی نمارا — نمونه داخلی و غیرعمومی</small></footer>
  </div>;
}


export default function App(){
  const path = window.location.pathname;
  if(path === '/studio' || path.startsWith('/studio/')) return <AdminStudio/>;
  if(path.startsWith('/admin/')) return <TenantAdmin slug={decodeURIComponent(path.split('/')[2] || '')}/>;
  const slug = path.startsWith('/store/') ? decodeURIComponent(path.split('/')[2] || '') : 'aria-demo';
  return <TenantStorefront slug={slug}/>;
}
