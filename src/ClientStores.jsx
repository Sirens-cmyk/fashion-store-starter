import React, { useEffect, useState } from 'react';

const statusLabel = { draft: 'پیش‌نویس', preview: 'پیش‌نمایش', active: 'فعال', suspended: 'متوقف', archived: 'بایگانی' };

export default function ClientStores({ supabase }) {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('platform_stores')
      .select('id,name,slug,business_type,template_key,status,owner_email,created_at')
      .order('created_at', { ascending: false });
    if (queryError) {
      setError('فهرست فروشگاه‌ها بارگذاری نشد؛ دسترسی دیتابیس را بررسی کنید.');
      setStores([]);
      setLoading(false);
      return;
    }
    const rows = await Promise.all((data || []).map(async (store) => {
      const [products, orders] = await Promise.all([
        supabase.from('tenant_products').select('id', { count: 'exact', head: true }).eq('store_id', store.id),
        supabase.from('tenant_orders').select('id', { count: 'exact', head: true }).eq('store_id', store.id),
      ]);
      return { ...store, productCount: products.count ?? 0, orderCount: orders.count ?? 0 };
    }));
    setStores(rows);
    setLoading(false);
  }

  useEffect(() => { if (supabase) load(); }, [supabase]);

  return <section style={{ margin: '18px auto', width: 'min(1180px, calc(100% - 32px))', direction: 'rtl', color: '#24251f' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
      <div>
        <small style={{ color: '#9a815b', letterSpacing: 1 }}>NEMARA SAAS / CLIENT STORES</small>
        <h2 style={{ margin: '5px 0', fontSize: 22 }}>فروشگاه‌های مشتریان</h2>
        <p style={{ margin: 0, color: '#777', fontSize: 13 }}>مدیریت مستقل فروشگاه‌ها، محصولات و سفارش‌های آزمایشی</p>
      </div>
      <button onClick={load} style={{ border: '1px solid #d8d1c5', background: '#fff', padding: '10px 16px', cursor: 'pointer' }}>بروزرسانی فهرست</button>
    </div>
    {loading ? <p>در حال دریافت اطلاعات فروشگاه‌ها…</p> : error ? <p role="alert" style={{ color: '#a33' }}>{error}</p> : stores.length === 0 ? <p>هنوز فروشگاهی ثبت نشده است.</p> :
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 12 }}>
        {stores.map(store => <article key={store.id} style={{ background: '#fff', border: '1px solid #e8e3da', borderRadius: 12, padding: 16, boxShadow: '0 4px 18px rgba(0,0,0,.035)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
            <strong>{store.name}</strong>
            <span style={{ fontSize: 11, background: store.status === 'active' ? '#e5f3e9' : '#f3eee5', color: store.status === 'active' ? '#28633a' : '#80663e', borderRadius: 20, padding: '4px 9px' }}>{statusLabel[store.status] || store.status}</span>
          </div>
          <div style={{ color: '#777', fontSize: 12, marginTop: 7 }}>{store.slug} · قالب {store.template_key}</div>
          <div style={{ display: 'flex', gap: 18, marginTop: 16, fontSize: 13 }}>
            <span>محصولات: <b>{store.productCount}</b></span>
            <span>سفارش‌ها: <b>{store.orderCount}</b></span>
          </div>
          {store.owner_email && <div style={{ marginTop: 10, fontSize: 12, color: '#777' }}>ایمیل مالک: {store.owner_email}</div>}
        </article>)}
      </div>}
  </section>;
}
