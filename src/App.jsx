import React,{useState}from'react';
const items=[
 ['مانتو لینن بهاره','۱٬۲۸۰٬۰۰۰','https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=900&q=85','مانتو'],
 ['پیراهن مینیمال','۹۸۰٬۰۰۰','https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85','پیراهن'],
 ['ست روزمره','۱٬۱۵۰٬۰۰۰','https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85','ست']
];
// Advertising slots are optional and remain hidden until a store admin configures an approved campaign.
const adSlots={
 homeAfterHero:null,
 homeBeforeFooter:null,
 footer:null
};
function AdSlot({campaign}) {
 if(!campaign?.enabled || !campaign?.image || !campaign?.href) return null;
 return <aside className="ad-slot" aria-label="تبلیغات">
  <small>تبلیغات</small>
  <a href={campaign.href} target="_blank" rel="noopener noreferrer">
   <img src={campaign.image} alt={campaign.alt||campaign.title||'محتوای تبلیغاتی'}/>
   <span><b>{campaign.title}</b>{campaign.description&&<em>{campaign.description}</em>}</span>
  </a>
 </aside>;
}
const footerGroups=[
 {title:'دسترسی سریع',links:['صفحه اصلی','فروشگاه','درباره ما','تماس با ما']},
 {title:'راهنمای خرید',links:['نحوه ثبت سفارش','راهنمای انتخاب سایز','روش‌های ارسال','پیگیری سفارش']},
 {title:'پشتیبانی و قوانین',links:['پرسش‌های متداول','شرایط بازگشت کالا','قوانین و مقررات','حریم خصوصی']}
];
export default function App(){
 const[cart,setCart]=useState([]),[page,setPage]=useState('خانه');
 const go=(name)=>setPage(name);
 return <>
  <div className="bar">ارسال رایگان برای سفارش‌های بالای ۲ میلیون تومان</div>
  <header><b className="logo">◈ نِمارا</b><nav>{['خانه','فروشگاه','درباره ما','تماس با ما'].map(x=><button key={x} onClick={()=>go(x)}>{x}</button>)}</nav><button className="cart" onClick={()=>go('سبد خرید')}>سبد خرید ({cart.length})</button></header>
  {page==='خانه'||page==='فروشگاه'?<>
   <section className="hero"><div><small>COLLECTION / 2026</small><h1>سادگی، <em>زیبایی</em> و انتخابی ماندگار</h1><p>مجموعه‌ای از پوشاک منتخب برای استایلی متفاوت؛ کیفیتی که در جزئیات دیده می‌شود.</p><button className="dark" onClick={()=>go('فروشگاه')}>مشاهده محصولات ←</button></div><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85" alt="مجموعه پوشاک"/></section>
   <section className="trust"><span>✦ کیفیت منتخب</span><span>◷ ارسال سریع</span><span>◇ پرداخت امن</span><span>↺ ضمانت بازگشت</span></section>
   <AdSlot campaign={adSlots.homeAfterHero}/>
   <section className="products"><div className="heading"><div><small>THE EDIT</small><h2>محصولات منتخب</h2></div><span>تازه‌ترین انتخاب‌ها برای شما</span></div><div className="grid">{items.map((p,i)=><article key={i}><img src={p[2]} alt={p[0]}/><small>{p[3]}</small><h3>{p[0]}</h3><b>{p[1]} تومان</b><button onClick={()=>setCart([...cart,p])}>افزودن به سبد خرید +</button></article>)}</div></section>
   <AdSlot campaign={adSlots.homeBeforeFooter}/>
  </>:<section className="products"><h2>{page}</h2>{page==='سبد خرید'?<>{cart.length?cart.map((p,i)=><p key={i}>{p[0]} — {p[1]} تومان</p>):<p>سبد خرید شما خالی است.</p>}<button className="dark" onClick={()=>alert('ثبت سفارش و پرداخت پس از راه‌اندازی بک‌اند و اتصال درگاه فعال می‌شود.')}>ادامه ثبت سفارش</button></>:<p>این بخش در نسخه تکمیلی از پنل مدیریت فروشگاه قابل تنظیم خواهد بود.</p>}</section>}
  <AdSlot campaign={adSlots.footer}/>
  <footer className="site-footer">
   <div className="footer-main">
    <section className="footer-about"><b className="footer-logo">◈ نِمارا</b><p>فروشگاهی برای انتخابی ساده، مطمئن و خوش‌سلیقه. اطلاعات و هویت این بخش برای هر فروشگاه از پنل مدیریت قابل شخصی‌سازی خواهد بود.</p><div className="footer-social"><span>شبکه‌های اجتماعی:</span><span>لینک‌ها پس از تنظیم مدیر نمایش داده می‌شوند.</span></div></section>
    {footerGroups.map(group=><section className="footer-links" key={group.title}><h3>{group.title}</h3>{group.links.map(link=><button key={link} onClick={()=>go(link)}>{link}</button>)}</section>)}
    <section className="footer-contact"><h3>ارتباط با ما</h3><p>شماره تماس و نشانی فروشگاه از پنل مدیریت ثبت می‌شود.</p><p>پاسخ‌گویی به مشتریان در روزهای کاری</p></section>
   </div>
   <div className="footer-trust"><div><b>مجوزها و نمادهای اعتماد</b><p>نمادهای معتبر فروشگاه در این قسمت قرار می‌گیرند.</p></div><div className="trust-placeholders"><span>ای‌نماد: پس از دریافت مجوز</span><span>ساماندهی: در صورت دریافت</span><span>روش‌های پرداخت: پس از اتصال درگاه</span></div><small>هیچ نماد یا مجوزی بدون دریافت کد و لینک استعلام معتبر نمایش داده نمی‌شود.</small></div>
   <div className="footer-bottom"><span>© تمامی حقوق این وب‌سایت محفوظ است.</span><span>قدرت‌گرفته از هسته فروشگاهی قابل شخصی‌سازی</span></div>
  </footer>
 </>;
}