import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://gregorio.hermanosblazquez.com',
  // English at /, Spanish at /es/
  i18n: { locales: ['en', 'es'], defaultLocale: 'en' },
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } } })],
});
