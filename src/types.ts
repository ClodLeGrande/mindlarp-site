export type PageRoute = 'home' | 'models' | 'docs' | 'pricing';

export const CHAT_URL = 'https://chat.mindlarp.com';

export const ROUTE_PATHS: Record<PageRoute, string> = {
  home: '/',
  models: '/models',
  docs: '/docs',
  pricing: '/pricing',
};

export const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'MindLarp — Larp 1 & Larp 1 Coder',
  models: 'Models — Larp 1 & Larp 1 Coder | MindLarp',
  docs: 'Documentation — MindLarp API & SDKs',
  pricing: 'Pricing & Subscriptions — MindLarp',
};
