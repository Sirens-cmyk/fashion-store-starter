import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
const db = URL && KEY ? createClient(URL, KEY) : null;
const money = value => new Intl.NumberFormat('fa-IR').format(Number(value || 0)) + ' تومان';
const publicImage = path => {
  if (!path || !db) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return db.storage.from('nemara-media').getPublicUrl(path).data.publicUrl;
};

export default function TenantStorefront({ slug }) {
  const [store,setStore] = useState(null);
  const [categories,setCategories] = useState([]);
  const [products,setProducts] = useState([]);
  const [activeCategory,setActiveCategory] = useState('all');
  const [cart,setCart] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  useEffect(() => {
    let live = true;
    async function load() {
      if (!db) { setError('اتصال فروشگاه به پایگاه داده تنظیم نشده است.'); setLoading(false); return; }
      setLoading(true); setError('');
      const {data: shop, error: shopError} = await db.from('platform_stores').select('*').eq('slug',slug).eq('status','active').maybeSingle();
      if (shopError || !shop) { if(live){setError('فروشگاه پیدا نشد یا هنوز فعال نیست.');setLoading(false);} return; }
      const [{data: cats, error: catError},{data: items,error: itemError}] = await Promise.all([
        db.from('tenant_categories').select('id,name,slug,image_path,sort_order').eq('store_id',shop.id).eq('active',true).order('sort_order'),
        db.from('tenant_products').select('id,name,slug,description,price,compare_at_price,stock,image_paths,attributes,featured,category_id').eq('store_id',shop.id).eq('status','published').order('featured',{ascending:false}).order('created_at',{ascending:false})
      ]);
      if(!live)return;
      if(catError || itemError){setError('دریافت محصولات با خطا روبه‌رو شد.');setLoading(false);return;}
      setStore(shop);setCategories(cats||[]);setProducts(items||[]);setLoading(false);
    }
    load(); return ()=>{live=false;};
  },[slug]);
  const visible = useMemo(()=>activeCategory==='all'?products:products.filter(p=>p.category_id===activeCategory),[products,activeCategory]);
  const branding = store?.branding || {};
  const accent = branding.accent || '#343b35';
  if(loading)return <div className="tenant-state">در حال بارگذاری فروشگاه…</div>;
  if(error)return <div className="tenant-state"><h2>فروشگاه در دسترس نیست</h2><p>{error}</p><a href="/">بازگشت به نمارا</a></div>;
  return <div className="tenant-shop" dir="rtl" style={{'--shop-accent':accent}}>
    <div className="tenant-top"><span>فروشگاه مستقل در پلتفرم نمارا</span><span>پشتیبانی و خرید امن</span></div>
    <header className="tenant-header">
      <a className="tenant-logo" href="#home">{branding.logo_text || store.name}<small>فروشگاه اینترنتی</small></a>
      <nav><a href="#home">خانه</a><a href="#catalog">محصولات</a><a href="#about">درباره فروشگاه</a></nav>
      <button className="tenant-cart" onClick={()=>document.getElementById('cart-panel')?.scrollIntoView({behavior:'smooth'})}>سبد خرید ({cart.reduce((n,x)=>n+x.qty,0)})</button>
    </header>
    <main>
      <section className="tenant-hero" id="home">
        <div><small>ARIA COLLECTION</small><h1>{branding.headline || 'انتخابی برای استایل هر روز'}</h1><p>{branding.description || 'محصولات منتخب با جزئیات دقیق و تجربه خریدی ساده.'}</p><a href="#catalog">مشاهده محصولات</a></div>
        {branding.hero_image ? <img src={publicImage(branding.hero_image)} alt={store.name}/> : <div className="tenant-hero-art"><span>{store.name}</span><b>استایل، سادگی، کیفیت</b></div>}
      </section>
      <section className="tenant-trust"><span>✓ محصولات منتخب</span><span>✓ پشتیبانی فروشگاه</span><span>✓ اطلاعات شفاف محصول</span></section>
      <section className="tenant-catalog" id="catalog">
        <div className="tenant-heading"><div><small>THE COLLECTION</small><h2>محصولات فروشگاه</h2></div><span>{money(products.length)} </span></div>
        <div className="tenant-filters"><button className={activeCategory==='all'?'active':''} onClick={()=>setActiveCategory('all')}>همه محصولات</button>{categories.map(c=><button key={c.id} className={activeCategory===c.id?'active':''} onClick={()=>setActiveCategory(c.id)}>{c.name}</button>)}</div>
        {visible.length===0?<p className="tenant-empty">در این دسته‌بندی هنوز محصولی ثبت نشده است.</p>:<div className="tenant-grid">{visible.map(p=>{const paths=Array.isArray(p.image_paths)?p.image_paths:[];const image=publicImage(paths[0]);return <article className="tenant-product" key={p.id}><div className="tenant-product-image">{image?<img src={image} alt={p.name}/>:<div className="tenant-image-placeholder"><span>تصویر محصول</span><b>{store.name}</b></div>}{p.featured&&<i>منتخب</i>}</div><div className="tenant-product-info"><h3>{p.name}</h3><p>{p.description}</p><div className="tenant-price">{p.compare_at_price>p.price&&<del>{money(p.compare_at_price)}</del>}<strong>{money(p.price)}</strong></div><small>{p.stock>0?'موجود در انبار':'ناموجود'}</small><button disabled={p.stock<1} onClick={()=>setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:Math.min(x.qty+1,p.stock)}:x):[...old,{id:p.id,name:p.name,price:Number(p.price),qty:1,stock:p.stock}]})}>افزودن به سبد خرید</button></div></article>})}</div>}
      </section>
      <section className="tenant-cart-panel" id="cart-panel"><div><small>YOUR BAG</small><h2>سبد خرید</h2></div>{cart.length===0?<p>سبد خرید شما خالی است.</p>:<><div className="tenant-cart-lines">{cart.map(item=><div key={item.id}><span>{item.name}</span><span>{item.qty} عدد</span><b>{money(item.price*item.qty)}</b><button onClick={()=>setCart(old=>old.filter(x=>x.id!==item.id))}>حذف</button></div>)}</div><strong>جمع سبد: {money(cart.reduce((n,x)=>n+x.price*x.qty,0))}</strong><p className="tenant-checkout-note">سبد خرید در این مرحله نمایشی است؛ اتصال ثبت سفارش و پرداخت آنلاین در مرحله بعد تکمیل و آزمایش می‌شود.</p></>}</section>
      <section className="tenant-about" id="about"><h2>{store.name}</h2><p>{branding.description || 'به فروشگاه ما خوش آمدید.'}</p>{store.contact_phone&&<p>تماس: {store.contact_phone}</p>}</section>
    </main>
    <footer className="tenant-footer">قدرت‌گرفته از نمارا · فروشگاه مستقل {store.name}</footer>
    <style>{`
      .tenant-shop{min-height:100vh;background:#fff;color:#252720;font-family:Vazirmatn,Tahoma,sans-serif}.tenant-top{display:flex;justify-content:space-between;padding:9px 6%;background:#272923;color:#eee;font-size:11px}.tenant-header{height:78px;padding:0 6%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eee;position:sticky;top:0;background:#fff;z-index:5}.tenant-logo{font-size:20px;font-weight:800;color:#252720;text-decoration:none}.tenant-logo small{display:block;font-size:9px;color:#999;font-weight:400}.tenant-header nav{display:flex;gap:25px}.tenant-header nav a{font-size:12px;color:#555;text-decoration:none}.tenant-cart{border:1px solid #ddd;background:white;padding:10px 15px;font:inherit;font-size:11px;cursor:pointer}.tenant-hero{padding:55px 8%;min-height:390px;background:#f2f0eb;display:grid;grid-template-columns:1fr 1fr;gap:35px;align-items:center}.tenant-hero small,.tenant-heading small,.tenant-cart-panel small{color:var(--shop-accent);letter-spacing:1.5px;font-size:10px}.tenant-hero h1{font-size:clamp(34px,5vw,58px);line-height:1.5;margin:12px 0}.tenant-hero p{line-height:2;color:#696960;font-size:14px}.tenant-hero a,.tenant-product-info button{display:inline-block;background:var(--shop-accent);color:#fff;text-decoration:none;border:0;padding:13px 22px;font:inherit;font-size:12px;cursor:pointer}.tenant-hero-art{min-height:270px;background:linear-gradient(140deg,#d9d3c7,#eee9df);display:flex;flex-direction:column;justify-content:center;align-items:center;color:#57584e;gap:12px}.tenant-hero-art span{font-size:34px;font-weight:800}.tenant-hero-art b{font-size:13px}.tenant-hero>img{width:100%;height:280px;object-fit:cover}.tenant-trust{display:flex;justify-content:space-around;padding:20px 6%;border-bottom:1px solid #eee;color:#666;font-size:12px}.tenant-catalog{padding:55px 7%}.tenant-heading{display:flex;justify-content:space-between;align-items:end}.tenant-heading h2,.tenant-cart-panel h2{font-size:25px;margin:6px 0}.tenant-heading>span{font-size:11px;color:#999}.tenant-filters{display:flex;gap:8px;flex-wrap:wrap;margin:25px 0}.tenant-filters button{background:#fff;border:1px solid #ddd;padding:9px 15px;font:inherit;font-size:11px;cursor:pointer}.tenant-filters button.active{background:var(--shop-accent);color:white;border-color:var(--shop-accent)}.tenant-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.tenant-product{border:1px solid #eee;background:#fff}.tenant-product-image{height:290px;background:#f5f3ef;position:relative}.tenant-product-image img{width:100%;height:100%;object-fit:cover}.tenant-product-image i{position:absolute;top:12px;right:12px;background:white;padding:6px 10px;font-size:10px;font-style:normal}.tenant-image-placeholder{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#aaa;gap:12px}.tenant-image-placeholder b{color:#777;font-size:18px}.tenant-product-info{padding:16px}.tenant-product-info h3{margin:0 0 8px;font-size:15px}.tenant-product-info p{min-height:38px;color:#888;font-size:11px;line-height:1.8}.tenant-price{display:flex;flex-direction:column;gap:4px;margin:14px 0 6px}.tenant-price del{color:#aaa;font-size:10px}.tenant-price strong{font-size:15px}.tenant-product-info>small{display:block;color:#888;margin:8px 0}.tenant-product-info button{width:100%;margin-top:8px}.tenant-product-info button:disabled{opacity:.45;cursor:not-allowed}.tenant-cart-panel{padding:35px 7%;background:#f7f6f3}.tenant-cart-panel>p{font-size:12px;color:#777}.tenant-cart-lines{margin:18px 0}.tenant-cart-lines>div{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:12px;padding:12px 0;border-bottom:1px solid #e4e1da;font-size:12px;align-items:center}.tenant-cart-lines button{border:0;background:none;color:#a33;cursor:pointer}.tenant-checkout-note{font-size:11px!important;color:#956d30!important}.tenant-about{padding:35px 7%;line-height:2}.tenant-about p{font-size:12px;color:#777}.tenant-footer{background:#272923;color:#ddd;padding:25px 7%;font-size:11px}.tenant-state{min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Vazirmatn,Tahoma,sans-serif;color:#555}.tenant-state a{color:#765d39}.tenant-empty{padding:30px;text-align:center;color:#888}
      @media(max-width:700px){.tenant-header{height:auto;min-height:68px;flex-wrap:wrap;padding:12px 4%;gap:10px}.tenant-header nav{order:3;width:100%;justify-content:space-between;border-top:1px solid #eee;padding-top:10px}.tenant-header nav a{font-size:10px}.tenant-hero{grid-template-columns:1fr;padding:32px 5%;gap:22px}.tenant-hero-art,.tenant-hero>img{min-height:190px;height:190px}.tenant-trust{gap:12px;flex-wrap:wrap;font-size:10px}.tenant-catalog{padding:38px 4%}.tenant-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.tenant-product-image{height:190px}.tenant-product-info{padding:10px}.tenant-product-info h3{font-size:12px}.tenant-cart-lines>div{grid-template-columns:1.5fr .6fr 1fr auto;font-size:10px}.tenant-top{padding:8px 4%;font-size:9px}}
    `}</style>
  </div>;
}
