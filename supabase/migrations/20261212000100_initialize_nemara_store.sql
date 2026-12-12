create index if not exists order_items_product_idx on public.order_items(product_id);

-- Combine public-read and administrator-read behavior in single SELECT policies.
drop policy if exists "Public can read store settings" on public.store_settings;
drop policy if exists "Store admins manage settings" on public.store_settings;
create policy "Read store settings" on public.store_settings
for select to anon, authenticated using (true);
create policy "Admins update store settings" on public.store_settings
for update to authenticated using ((select public.is_store_admin()))
with check ((select public.is_store_admin()));
create policy "Admins insert store settings" on public.store_settings
for insert to authenticated with check ((select public.is_store_admin()));
create policy "Admins delete store settings" on public.store_settings
for delete to authenticated using ((select public.is_store_admin()));

drop policy if exists "Admins manage categories" on public.categories;
drop policy if exists "Public reads active categories" on public.categories;
create policy "Read categories" on public.categories
for select to anon, authenticated using (active = true or (select public.is_store_admin()));
create policy "Admins write categories" on public.categories
for all to authenticated using ((select public.is_store_admin()))
with check ((select public.is_store_admin()));

drop policy if exists "Admins manage products" on public.products;
drop policy if exists "Public reads active products" on public.products;
create policy "Read products" on public.products
for select to anon, authenticated using (active = true or (select public.is_store_admin()));
create policy "Admins write products" on public.products
for all to authenticated using ((select public.is_store_admin()))
with check ((select public.is_store_admin()));

drop policy if exists "Admins manage banners" on public.banners;
drop policy if exists "Public reads active banners" on public.banners;
create policy "Read banners" on public.banners
for select to anon, authenticated using (
 (active = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
 or (select public.is_store_admin())
);
create policy "Admins write banners" on public.banners
for all to authenticated using ((select public.is_store_admin()))
with check ((select public.is_store_admin()));

drop policy if exists "Admins manage ad campaigns" on public.ad_campaigns;
drop policy if exists "Public reads active campaigns" on public.ad_campaigns;
create policy "Read ad campaigns" on public.ad_campaigns
for select to anon, authenticated using (
 (enabled = true and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
 or (select public.is_store_admin())
);
create policy "Admins write ad campaigns" on public.ad_campaigns
for all to authenticated using ((select public.is_store_admin()))
with check ((select public.is_store_admin()));
