import { defineLinksConfig } from './define';

export const linksConfig = defineLinksConfig({
  groups: [
    {
      name: '熟人',
      description: '一起写东西、一起折腾工具的朋友。',
      links: [
        { name: '纸飞机', url: 'https://example.com/paper-plane', description: '一个写日记的邻居。' },
        { name: '岭上', url: 'https://example.com/ridge', description: '摄影与长文。' },
        { name: '北窗', url: 'https://example.com/north-window', description: '前端、字体与书。' },
      ],
    },
    {
      name: '友链小伙伴',
      description: '常来常往的独立博客。',
      links: [
        { name: '微光', url: 'https://example.com/glimmer', description: '关于设计的小笔记。' },
        { name: '海边', url: 'https://example.com/seaside', description: '慢一点的记录。' },
      ],
    },
    {
      name: '单向关注',
      description: '喜欢但还没有交换友链的站点。',
      links: [
        { name: 'Astro', url: 'https://astro.build', description: '本站使用的框架。' },
        { name: 'MDN', url: 'https://developer.mozilla.org', description: '查文档的地方。' },
      ],
    },
  ],
});
