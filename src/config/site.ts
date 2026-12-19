import { defineSiteConfig } from './define';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/instrument-sans';
import '@fontsource/space-mono';

export const siteConfig = defineSiteConfig({
  title: 'Glacial Notes',
  subtitle: 'overcast, and the snow is two meters deep.',
  url: 'https://glacialnotes.com',
  author: 'Masha Klimkin (0190)',
  avatar: '/mountains.svg',
  lang: 'en',
  description: 'Description',
  keywords: [],
  timezone: 'Europe/Berlin',
  since: 2026,
  theme: 'system',
  pagination: { daily: 8, post: 8 },
  nav: [
    { title: 'Diary', link: '/' },
    {
      title: 'Blog',
      items: [
        { title: 'All posts', link: '/posts' },
        { title: 'Categories', link: '/categories' },
        { title: 'Tags', link: '/tags' },
        { title: 'Archives', link: '/archives' },
      ],
    },
    { title: 'About', link: '/about' },
  ],
  footerNav: [
    { title: 'Archives', link: '/archives' },
    { title: 'RSS', link: '/feed.xml' },
  ],
  bottomNav: {
    enabled: true,
    items: [
      { title: 'Diary', link: '/' },
      { title: 'Blog', link: '/posts' },
      { title: 'About', link: '/about' },
    ]
  },
  rss: {
    enabled: true,
    default: { enabled: true, scope: 'all' },
    diary: { enabled: true },
    posts: { enabled: true },
    fullText: false,
    limit: 20,
  },
  comments: {
    enabled: false,
    provider: 'twikoo',
    twikoo: { envId: '', region: '' },
    waline: { serverURL: '' },
    artalk: { server: '', site: '' },
  },
  mdx: {
    meting: {
      api: 'https://163.hyc.moe/',
      timeout: 5000,
      cache: {
        enabled: true,
        ttl: {
          playlist: 1 * 24 * 60 * 60 * 1000,
          search: 1 * 24 * 60 * 60 * 1000,
          default: 30 * 24 * 60 * 60 * 1000,
        },
      },
    },
  },
  inject: {
    headEnd:
      '<script async src="" data-website-id="1780b60d-fb65-4fcb-9a99-476453d45f96" data-domains="daybook.demo.ksable.top"></script>',
    //   bodyEnd: '<script src="/custom.js" defer></script>',
  },
  seo: {
    ogImage: '/og-default.png',
    twitterCard: 'summary_large_image',
  },
  sitemap: { enabled: true, includeProtected: false },
  robots: { enabled: true, disallow: [] },
  copyright: { enabled: true, yearFrom: 2026 },
});
