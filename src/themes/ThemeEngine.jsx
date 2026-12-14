import React from 'react';
import { getTheme, DEFAULT_THEME_ID } from './registry.js';
import './theme-engine.css';

export function normalizeStorefrontProduct(product) {
  const attributes = product?.attributes || {};
  const images = Array.isArray(product?.images) ? product.images : [];
  return {
    id: product?.id,
    name: product?.name || 'محصول بدون نام',
    price: Number(product?.price || 0),
    stock: Number(product?.stock ?? 0),
    category: attributes.category || product?.category || 'بدون دسته',
    image: images[0] || product?.image || '',
    images,
    description: product?.description || '',
    attributes,
    active: product?.active !== false
  };
}

export default function ThemeEngine({
  themeId = DEFAULT_THEME_ID,
  products = [],
  settings = {},
  banner = {},
  onAddToCart,
  onOpenCart,
  cartCount = 0
}) {
  const theme = getTheme(themeId);
  const Component = theme.component;
  if (!Component) return null;
  const catalog = products.filter(p => p.active !== false).map(normalizeStorefrontProduct);
  return <Component
    products={catalog}
    settings={settings}
    banner={banner}
    onAddToCart={onAddToCart}
    onOpenCart={onOpenCart}
    cartCount={cartCount}
  />;
}
