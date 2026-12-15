# Nemara Private Studio

استودیوی داخلی و خصوصی نمارا برای شش نمونه فروشگاهی.

## راه‌اندازی
1. فایل `.env.example` را به `.env.local` کپی کنید.
2. مقدار `VITE_SUPABASE_ANON_KEY` را با کلید Publishable یا anon پروژه Supabase جایگزین کنید. هرگز service_role یا secret key را در این فایل قرار ندهید.
3. در Supabase یک bucket خصوصی با نام `nemara-studio-media` بسازید؛ سقف فایل 10MB و MIMEهای مجاز JPG/PNG/WebP/AVIF.
4. ایمیل مدیر باید در `public.store_admins` با `active=true` ثبت شده باشد.
5. اجرا:
```bash
npm install
npm run dev
npm run build
```

## تصاویر
تصاویر در bucket خصوصی `nemara-studio-media` ذخیره می‌شوند. مسیر هر تصویر به شکل `<auth.uid>/<store_key>/<slot>` است. آپلودها با upsert انجام می‌شوند و URL امضاشده یک‌ساعته برای پیش‌نمایش گرفته می‌شود. هیچ تصویر آماده‌ای در سورس وجود ندارد.

## امنیت
- فقط ورود با Supabase Auth؛ ثبت‌نام عمومی وجود ندارد.
- پس از ورود، مجوز با RPC `is_store_admin()` کنترل می‌شود.
- کلید publishable/anon فقط در مرورگر قرار می‌گیرد؛ service_role هرگز در کلاینت نیست.
- دسترسی Storage با RLS و سیاست‌های مدیر محدود شده است.
