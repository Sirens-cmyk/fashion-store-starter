import HomeStyleTheme from './home-style/HomeStyleTheme.jsx';

export const THEME_REGISTRY = Object.freeze({
  classic: {
    id: 'classic',
    name: 'نمارا کلاسیک',
    description: 'قالب پایه فعلی فروشگاه',
    status: 'available',
    component: null,
    capabilities: ['products', 'categories', 'search', 'cart', 'checkout']
  },
  'home-style': {
    id: 'home-style',
    name: 'Home Style',
    description: 'قالب مینیمال و لوکس مخصوص کالای خواب و خانه',
    status: 'available',
    component: HomeStyleTheme,
    capabilities: ['products', 'categories', 'search', 'cart']
  }
});

export const DEFAULT_THEME_ID = 'classic';
export const getTheme = (id) => THEME_REGISTRY[id] || THEME_REGISTRY[DEFAULT_THEME_ID];
export const listThemes = () => Object.values(THEME_REGISTRY).map(({ component, ...theme }) => theme);
