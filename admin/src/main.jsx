import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutDashboard, Package, Layers3, Image, Megaphone, ShoppingBag, Settings, LogOut, Menu, Search, RefreshCw, ShieldCheck, AlertCircle, Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import './admin.css';

const money = n => new Intl.NumberFormat('fa-IR').format(Number(n) || 0) + ' تومان';
const nav = [
  ['داشبورد', LayoutDashboard], ['محصولات', Package], ['دسته‌بندی‌ها', Layers3],
  ['بنرها', Image], ['تبلیغات', Megaphone], ['سفارش‌ها', ShoppingBag], ['تنظیمات', Settings]
];

function App() {
  const [session, setSession] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [authMessage, setAuthMessage] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState('داشبورد');
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState('');
  const [data, setData] = useState({ products: [], banners: [], ads: [], orders: [], settings: null });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [productDraft, setProductDraft] = useState({ name:'', price:'', category:'', image:'', description:'' });
  const [editingId, setEditingId] = useState(null);

  const toast = message => { setNotice(message); window.setTimeout(() => setNotice(''), 3600); };
  const loadData = async () => {
    if (!supabase) return;
    setLoading(true);
    const [products, banners, ads, orders, settings] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending:false }),
      supabase.from('banners').select('*').order('sort_order'),
      supabase.from('ad_campaigns').select('*').order('priority', { ascending:false }),
      supabase.from('orders').select('id,order_number,customer_name,total_amount,status,payment_status,created_at').order('created_at', { ascending:false }).limit(100),
      supabase.from('store_settings').select('*').eq('store_key','default').maybeSingle()
    ]);
    const firstError = [products,banners,ads,orders,settings].find(x => x.error)?.error;
    if (firstError) toast('برخی اطلاعات بارگذاری نشد: ' + firstError.message);
    setData({ products:products.data||[], banners:banners.data||[], ads:ads.data||[], orders:orders.data||[], settings:settings.data||null });
    setLoading(false);
  };

  useEffect(() => {
    if (!supabase) { setAuthChecked(true); return; }
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const { data:{subscription} } = supabase.auth.onAuthStateChange((event, next) => { setSession(next); if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true); });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let live = true;
    setAuthChecked(false);
    (async () => {
      if (!supabase || !session?.user) { if(live){setAuthorized(false);setAuthChecked(true);} return; }
      const { data, error } = await supabase.from('store_admins').select('user_id').eq('user_id',session.user.id).eq('active',true).maybeSingle();
      if(live){
        setAuthorized(Boolean(data && !error));
        setAuthChecked(true);
        if (error) console.error('Admin permission check failed:', error.message);
      }
    })();
    return () => { live = false; };
  }, [session]);

  useEffect(() => { if (authorized) loadData(); }, [authorized]);

  const categories = useMemo(() => [...new Set(data.products.map(p => p.attributes?.category).filter(Boolean))], [data.products]);
  const filteredProducts = data.products.filter(p => (p.name||'').toLowerCase().includes(search.toLowerCase()) || (p.sku||'').toLowerCase().includes(search.toLowerCase()));
  const stats = [
    ['کل محصولات', data.products.length, Package],
    ['محصولات فعال', data.products.filter(p=>p.active).length, ShieldCheck],
    ['سفارش‌ها', data.orders.length, ShoppingBag],
    ['تبلیغات فعال', data.ads.filter(a=>a.enabled).length, Megaphone]
  ];

  const signIn = async e => {
    e.preventDefault(); if(!email || !password) return;
    setBusy(true); const {error} = await supabase.auth.signInWithPassword({email,password}); setBusy(false);
    if(error) toast('ورود ناموفق بود؛ اطلاعات ورود را بررسی کنید.');
    else { setPassword(''); toast('ورود انجام شد؛ در حال بررسی مجوز مدیر…'); }
  };
  const sendPasswordReset = async e => {
    e.preventDefault();
    if (!email) return toast('ابتدا ایمیل حساب را وارد کنید.');
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: 'https://nemara-admin-green.vercel.app' });
    setBusy(false);
    if (error) return toast('ارسال لینک بازیابی انجام نشد؛ تنظیمات ایمیل و آدرس بازگشت Supabase باید بررسی شود.');
    setAuthMessage('اگر این ایمیل ثبت شده باشد، لینک بازیابی ارسال می‌شود. پوشه Spam را هم بررسی کنید.');
    setAuthMode('login');
  };
  const updateRecoveredPassword = async e => {
    e.preventDefault();
    if (password.length < 8) return toast('رمز جدید باید حداقل ۸ کاراکتر باشد.');
    if (password !== confirmPassword) return toast('تکرار رمز با رمز جدید یکسان نیست.');
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return toast('تغییر رمز انجام نشد؛ لینک ممکن است منقضی شده باشد.');
    setPassword(''); setConfirmPassword(''); setRecoveryMode(false);
    await supabase.auth.signOut();
    setSession(null); setAuthMessage('رمز با موفقیت تغییر کرد. اکنون با رمز جدید وارد شوید.'); setAuthMode('login');
  };
  const signUp = async e => {
    e.preventDefault();
    if (!email || password.length < 8) return toast('رمز عبور باید حداقل ۸ کاراکتر باشد.');
    if (password !== confirmPassword) return toast('تکرار رمز عبور با رمز اصلی یکسان نیست.');
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (error) return toast('ثبت‌نام انجام نشد؛ ایمیل را بررسی کنید یا بعداً دوباره تلاش کنید.');
    setPassword(''); setConfirmPassword('');
    setAuthMessage(data.session ? 'حساب ساخته شد. برای ورود به مدیریت، مدیر اصلی باید دسترسی این حساب را تأیید کند.' : 'حساب ساخته شد. اگر تأیید ایمیل فعال باشد، لینک تأیید برای شما ارسال می‌شود. پس از تأیید، مدیر اصلی باید دسترسی مدیریت را فعال کند.');
    toast('ثبت‌نام با موفقیت ارسال شد.');
    if (!data.session) setAuthMode('login');
  };
  const signOut = async () => { await supabase.auth.signOut(); setAuthorized(false); setPage('داشبورد'); };
  const saveProduct = async e => {
    e.preventDefault();
    if(!productDraft.name.trim() || Number(productDraft.price)<=0) return toast('نام و قیمت معتبر وارد کنید.');
    const payload = { name:productDraft.name.trim(), price:Number(productDraft.price), description:productDraft.description, images:productDraft.image?[productDraft.image]:[], attributes:{category:productDraft.category||'بدون دسته'}, active:true };
    const query = editingId ? supabase.from('products').update(payload).eq('id',editingId) : supabase.from('products').insert({...payload,slug:productDraft.name.trim().toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu,'-')+'-'+Math.random().toString(36).slice(2,7)});
    const {error} = await query;
    if(error) return toast('ذخیره انجام نشد: '+error.message);
    setProductDraft({name:'',price:'',category:'',image:'',description:''}); setEditingId(null); await loadData(); toast('محصول ذخیره شد.');
  };
  const removeProduct = async id => { if(!window.confirm('این محصول حذف شود؟')) return; const {error}=await supabase.from('products').delete().eq('id',id); if(error)return toast(error.message); await loadData(); toast('محصول حذف شد.'); };

  if (!isSupabaseConfigured) return <div className="setup"><ShieldCheck size={38}/><h1>اتصال پنل هنوز تنظیم نشده</h1><p>متغیرهای VITE_SUPABASE_URL و VITE_SUPABASE_PUBLISHABLE_KEY را در تنظیمات محیطی پروژه پنل وارد کنید.</p></div>;
  if (recoveryMode) return <main className="login-screen"><section className="login-card"><div className="brand-mark">N</div><span className="eyebrow">NEMARA COMMERCE</span><h1>تنظیم رمز عبور جدید</h1><p>رمز جدید را وارد و تکرار کنید.</p><form onSubmit={updateRecoveredPassword}><label>رمز جدید<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/></label><label>تکرار رمز جدید<input type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/></label><button className="primary" disabled={busy}>{busy?'در حال ذخیره…':'ذخیره رمز جدید'}</button></form></section></main>;
  if (!session) return <main className="login-screen"><section className="login-card"><div className="brand-mark">N</div><span className="eyebrow">NEMARA COMMERCE</span><div className="auth-tabs"><button type="button" className={authMode==='login'?'selected':''} onClick={()=>{setAuthMode('login');setAuthMessage('');}}>ورود</button><button type="button" className={authMode==='signup'?'selected':''} onClick={()=>{setAuthMode('signup');setAuthMessage('');}}>ثبت‌نام</button></div><h1>{authMode==='login'?'ورود به پنل مدیریت':authMode==='signup'?'ساخت حساب کاربری':'بازیابی رمز عبور'}</h1><p>{authMode==='login'?'ایمیل و رمز عبور حساب خود را وارد کنید.':authMode==='signup'?'یک حساب بسازید؛ فعال‌سازی دسترسی مدیریت جداگانه انجام می‌شود.':'ایمیل حساب را وارد کنید تا لینک بازیابی ارسال شود.'}</p>{authMessage&&<div className="auth-message">{authMessage}</div>}{authMode==='forgot'?<form onSubmit={sendPasswordReset}><label>ایمیل<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><button className="primary" disabled={busy}>{busy?'در حال ارسال…':'ارسال لینک بازیابی'}</button><button type="button" className="auth-link" onClick={()=>setAuthMode('login')}>بازگشت به ورود</button></form>:<form onSubmit={authMode==='login'?signIn:signUp}><label>ایمیل<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>رمز عبور<input type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/></label>{authMode==='signup'&&<label>تکرار رمز عبور<input type="password" minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/></label>}{authMode==='login'&&<button type="button" className="auth-link" onClick={()=>{setAuthMode('forgot');setAuthMessage('');}}>رمز عبور را فراموش کرده‌ام</button>}<button className="primary" disabled={busy}>{busy?'لطفاً صبر کنید…':authMode==='login'?'ورود امن به پنل':'ثبت‌نام و ساخت حساب'}</button></form>}<small><ShieldCheck size={14}/> ثبت‌نام به‌تنهایی مجوز مدیریت ایجاد نمی‌کند.</small></section></main>;
  if (!authChecked) return <div className="loading-screen">در حال بررسی دسترسی…</div>;
  if (!authorized) return <div className="setup"><AlertCircle size={38}/><h1>این حساب دسترسی مدیریت ندارد</h1><p>ورود موفق بود، اما حساب شما در فهرست مدیران فعال فروشگاه ثبت نشده است.</p><button className="secondary" onClick={signOut}>خروج از حساب</button></div>;

  return <div className="admin-shell">
    <aside className={'sidebar '+(mobileNav?'open':'')}><div className="side-brand"><div className="brand-mark">N</div><div><b>نمارا</b><small>مرکز مدیریت فروشگاه</small></div></div><div className="side-label">مدیریت فروشگاه</div>{nav.map(([label,Icon])=><button key={label} className={'nav-item '+(page===label?'active':'')} onClick={()=>{setPage(label);setMobileNav(false)}}><Icon size={18}/>{label}</button>)}<div className="side-bottom"><div className="admin-user"><span>{session.user.email?.slice(0,1).toUpperCase()}</span><div><b>مدیر فروشگاه</b><small>{session.user.email}</small></div></div><button className="logout" onClick={signOut}><LogOut size={17}/> خروج از حساب</button></div></aside>
    <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div><span className="eyebrow">NEMARA / CONTROL CENTER</span><h1>{page}</h1></div><div className="top-actions"><a href="https://fashion-store-starter.vercel.app" target="_blank" rel="noreferrer">مشاهده فروشگاه <ExternalLink size={14}/></a><button className="icon-btn" onClick={loadData} title="به‌روزرسانی"><RefreshCw size={17}/></button></div></header>
      {page==='داشبورد'&&<><section className="welcome"><div><span>خوش آمدید</span><h2>همه چیز تحت کنترل شماست.</h2><p>وضعیت فروشگاه و فعالیت‌های اخیر را از یک نقطه مدیریت کنید.</p></div><div className="welcome-icon"><LayoutDashboard size={34}/></div></section><section className="stat-grid">{stats.map(([label,value,Icon])=><article className="stat-card" key={label}><span><Icon size={19}/></span><small>{label}</small><b>{value.toLocaleString('fa-IR')}</b></article>)}</section><section className="panel-card"><div className="section-head"><div><h3>آخرین سفارش‌ها</h3><p>آخرین سفارش‌های ثبت‌شده در فروشگاه</p></div><button className="text-btn" onClick={()=>setPage('سفارش‌ها')}>مشاهده همه</button></div><Orders orders={data.orders.slice(0,5)}/></section></>}
      {page==='محصولات'&&<section className="panel-card"><div className="section-head"><div><h3>مدیریت محصولات</h3><p>افزودن، ویرایش و حذف محصولات فروشگاه</p></div><div className="search-box"><Search size={16}/><input placeholder="جستجوی نام یا SKU" value={search} onChange={e=>setSearch(e.target.value)}/></div></div><form className="product-form" onSubmit={saveProduct}><input placeholder="نام محصول" value={productDraft.name} onChange={e=>setProductDraft({...productDraft,name:e.target.value})} required/><input type="number" min="1" placeholder="قیمت (تومان)" value={productDraft.price} onChange={e=>setProductDraft({...productDraft,price:e.target.value})} required/><input placeholder="دسته‌بندی" value={productDraft.category} onChange={e=>setProductDraft({...productDraft,category:e.target.value})}/><input placeholder="لینک تصویر" value={productDraft.image} onChange={e=>setProductDraft({...productDraft,image:e.target.value})}/><input className="wide" placeholder="توضیحات محصول" value={productDraft.description} onChange={e=>setProductDraft({...productDraft,description:e.target.value})}/><button className="primary"><Plus size={16}/>{editingId?'ذخیره ویرایش':'افزودن محصول'}</button>{editingId&&<button type="button" className="secondary" onClick={()=>{setEditingId(null);setProductDraft({name:'',price:'',category:'',image:'',description:''})}}>لغو</button>}</form><div className="table-wrap"><table><thead><tr><th>محصول</th><th>دسته‌بندی</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>{filteredProducts.map(p=><tr key={p.id}><td><div className="product-cell">{p.images?.[0]?<img src={p.images[0]} alt=""/>:<span className="placeholder-img"><Package size={17}/></span>}<b>{p.name}</b></div></td><td>{p.attributes?.category||'—'}</td><td>{money(p.price)}</td><td>{p.stock??'—'}</td><td><span className={'status '+(p.active?'good':'muted')}>{p.active?'فعال':'غیرفعال'}</span></td><td><div className="row-actions"><button onClick={()=>{setEditingId(p.id);setProductDraft({name:p.name,price:String(p.price),category:p.attributes?.category||'',image:p.images?.[0]||'',description:p.description||''});window.scrollTo({top:0,behavior:'smooth'})}}><Pencil size={15}/></button><button className="delete" onClick={()=>removeProduct(p.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div></section>}
      {page==='دسته‌بندی‌ها'&&<section className="panel-card"><div className="section-head"><div><h3>دسته‌بندی‌های فعلی</h3><p>در این نسخه دسته‌ها از ویژگی دسته‌بندی محصولات خوانده می‌شوند.</p></div></div><div className="category-chips">{categories.map(c=><span key={c}>{c}</span>)}{!categories.length&&<p>هنوز دسته‌بندی ثبت نشده است.</p>}</div><div className="info-note">مدیریت مستقل جدول دسته‌بندی‌ها پس از تطبیق ساختار جدول categories به این بخش اضافه می‌شود.</div></section>}
      {page==='بنرها'&&<section className="panel-card"><div className="section-head"><div><h3>بنرهای فروشگاه</h3><p>فهرست بنرهای ثبت‌شده</p></div></div>{data.banners.map(b=><div className="simple-row" key={b.id}>{b.image_url&&<img src={b.image_url} alt=""/>}<div><b>{b.title}</b><small>{b.placement} · {b.active?'فعال':'غیرفعال'}</small></div></div>)}{!data.banners.length&&<p className="empty">هنوز بنری ثبت نشده است.</p>}</section>}
      {page==='تبلیغات'&&<section className="panel-card"><div className="section-head"><div><h3>کمپین‌های تبلیغاتی</h3><p>وضعیت تبلیغات ثبت‌شده</p></div></div>{data.ads.map(a=><div className="simple-row" key={a.id}>{a.image_url&&<img src={a.image_url} alt=""/>}<div><b>{a.title}</b><small>{a.placement} · {a.enabled?'فعال':'غیرفعال'} · {a.clicks||0} کلیک</small></div></div>)}{!data.ads.length&&<p className="empty">هنوز تبلیغی ثبت نشده است.</p>}</section>}
      {page==='سفارش‌ها'&&<section className="panel-card"><div className="section-head"><div><h3>سفارش‌ها</h3><p>سوابق سفارش‌های ثبت‌شده</p></div></div><Orders orders={data.orders}/></section>}
      {page==='تنظیمات'&&<section className="panel-card"><div className="section-head"><div><h3>تنظیمات فروشگاه</h3><p>اطلاعات پایه فروشگاه از دیتابیس</p></div></div>{data.settings?<div className="settings-grid"><div><small>نام فروشگاه</small><b>{data.settings.name}</b></div><div><small>تلفن</small><b>{data.settings.phone||'ثبت نشده'}</b></div><div><small>ایمیل</small><b>{data.settings.email||'ثبت نشده'}</b></div><div><small>نشانی</small><b>{data.settings.address||'ثبت نشده'}</b></div></div>:<p className="empty">تنظیمات فروشگاه پیدا نشد.</p>}</section>}
      {loading&&<div className="loading-bar">در حال همگام‌سازی با پایگاه داده…</div>}
    </main>{notice&&<div className="toast">{notice}</div>}
  </div>;
}

function Orders({orders}) { return !orders.length?<p className="empty">هنوز سفارشی ثبت نشده است.</p>:<div className="table-wrap"><table><thead><tr><th>شماره</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>پرداخت</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>#{o.order_number}</td><td>{o.customer_name}</td><td>{money(o.total_amount)}</td><td><span className="status">{o.status}</span></td><td>{o.payment_status}</td></tr>)}</tbody></table></div>}

createRoot(document.getElementById('root')).render(<App/>);
