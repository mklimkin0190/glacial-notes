import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';
import { siteConfig as themeSiteConfig } from '../src/config/site';
import { loadSiteContext } from './site-context';

const root = fileURLToPath(new URL('..', import.meta.url));

/* ---------- 样式：改这里即可 ---------- */
const PALETTES = {
  dark: {
    bgTop: '#1D222A', // 渐变：上
    bgBottom: '#15181E', // 渐变：下
    line: '#2A303A', // 底部分隔线
    title: '#E8ECF1',
    subtitle: '#9AA5B3',
    accent: '#7FC3E6', // 图标、星星、网址
  },
  light: {
    bgTop: '#FAFCFD',
    bgBottom: '#E9EDF1',
    line: '#DFE3E9',
    title: '#2A2D33',
    subtitle: '#575B62',
    accent: '#1767A1',
  },
};
const COLORS = PALETTES[process.env.OG_THEME === 'light' ? 'light' : 'dark'];
const FONT_DIR = (pkg: string, file: string) => path.join(root, 'node_modules', '@fontsource', pkg, 'files', file);
const FONTS = {
  title: FONT_DIR('dm-sans', 'dm-sans-latin-500-normal.woff'),
  subtitle: FONT_DIR('instrument-sans', 'instrument-sans-latin-400-normal.woff'),
  mono: FONT_DIR('space-mono', 'space-mono-latin-400-normal.woff'),
};
const ICON_FILE = path.join(root, 'scripts', 'og-icon.svg'); // 细线图标
const ICON_HEIGHT = 160; // 图标高度（左下角）
const SUBTITLE_SPACING = 0.06; // 副标题字距（em），原版为 0.21
/* -------------------------------------- */
const W = 1200;
const H = 630;

function fail(message: string): never {
  console.error(`[daybook] ${message}`);
  process.exit(1);
}

function loadDotEnv(): void {
  const envFile = path.join(root, '.env');
  if (!existsSync(envFile)) return;
  try {
    process.loadEnvFile(envFile);
  } catch (error) {
    fail(`读取 .env 失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

interface ModeOptions {
  content: boolean;
  theme: boolean;
  contentDir?: string;
}

function parseModeArgs(argv: string[]): ModeOptions {
  let content = false;
  let theme = false;
  let contentDir: string | undefined;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--content') {
      content = true;
      theme = false;
      continue;
    }
    if (arg === '--theme' || arg === '--no-content') {
      theme = true;
      content = false;
      contentDir = undefined;
      continue;
    }
    if (arg.startsWith('--content=')) {
      const value = arg.slice('--content='.length);
      if (!value) fail('--content 需要一个目录');
      content = true;
      theme = false;
      contentDir = value;
      continue;
    }
    if (arg === '--content-repo') {
      const value = argv[index + 1];
      if (!value || value.startsWith('-')) fail('--content-repo 需要一个目录');
      content = true;
      theme = false;
      contentDir = value;
      index += 1;
      continue;
    }
    if (arg.startsWith('--content-repo=')) {
      const value = arg.slice('--content-repo='.length);
      if (!value) fail('--content-repo 需要一个目录');
      content = true;
      theme = false;
      contentDir = value;
      continue;
    }
    fail(`未知参数：${arg}\n用法：tsx scripts/make-og-image.ts [--content | --content-repo=<目录> | --theme]`);
  }

  return { content, theme, contentDir };
}

// 文字转成路径：不依赖系统字体，在任何机器上结果一致
function loadFont(file: string): opentype.Font {
  if (!existsSync(file)) fail(`找不到字体文件：${file}\n请先安装：pnpm add -D opentype.js @fontsource/dm-sans @fontsource/instrument-sans @fontsource/space-mono`);
  const buf = readFileSync(file);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

function textPath(
  font: opentype.Font,
  text: string,
  x: number,
  y: number,
  size: number,
  maxWidth: number,
  opts: { letterSpacing?: number; align?: 'start' | 'end' } = {},
): string {
  const letterSpacing = opts.letterSpacing ?? 0;
  // 文字过长时自动缩小字号
  const width = font.getAdvanceWidth(text, size, { letterSpacing });
  const fitted = width > maxWidth ? size * (maxWidth / width) : size;
  const finalWidth = font.getAdvanceWidth(text, fitted, { letterSpacing });
  const startX = opts.align === 'end' ? x - finalWidth : x;
  return font.getPath(text, startX, y, fitted, { letterSpacing }).toPathData(2);
}

loadDotEnv();

const options = parseModeArgs(process.argv.slice(2));
if (options.content) {
  process.env.CONTENT_REPO = options.contentDir || process.env.CONTENT_REPO_DIR || 'content';
} else if (options.theme) {
  delete process.env.CONTENT_REPO;
}

const context = await loadSiteContext(root, themeSiteConfig);
const { siteConfig } = context;

const title = siteConfig.title;
const subtitle = siteConfig.subtitle || '';
const siteUrl = (siteConfig as { url?: string }).url;
const host = siteUrl ? new URL(siteUrl).host : '';

// 图标：渲染为 PNG、裁掉空白边，放在左下角（与原版位置一致）
if (!existsSync(ICON_FILE)) fail(`找不到图标：${ICON_FILE}`);
const iconSvg = readFileSync(ICON_FILE, 'utf8')
  .replace(/fill="#[0-9a-fA-F]{3,6}"/, `fill="${COLORS.accent}"`)
  .replace(/width="[^"]*"/, 'width="1200"')
  .replace(/height="[^"]*"/, 'height="1200"');
const iconPng = await sharp(Buffer.from(iconSvg)).trim().resize({ height: ICON_HEIGHT }).png().toBuffer();
const iconMeta = await sharp(iconPng).metadata();
const iconH = iconMeta.height ?? ICON_HEIGHT;

const titleFont = loadFont(FONTS.title);
const subtitleFont = loadFont(FONTS.subtitle);
const monoFont = loadFont(FONTS.mono);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${COLORS.bgTop}" />
      <stop offset="1" stop-color="${COLORS.bgBottom}" />
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#page)" />
  <path d="M0 560h1200" stroke="${COLORS.line}" stroke-width="2" />
  <path d="M1024 176l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="${COLORS.accent}" />
  <path fill="${COLORS.title}" d="${textPath(titleFont, title, 96, 214, 92, 1008, { letterSpacing: 0.01 })}" />
  ${subtitle ? `<path fill="${COLORS.subtitle}" d="${textPath(subtitleFont, subtitle, 100, 278, 28, 1004, { letterSpacing: SUBTITLE_SPACING })}" />` : ''}
  ${siteConfig.author ? `<path fill="${COLORS.accent}" d="${textPath(monoFont, `${siteConfig.author} · ${siteConfig.since}`, 1104, 532, 22, 600, { align: 'end' })}" />` : ''}
</svg>`;

mkdirSync(context.publicDir, { recursive: true });
const output = path.join(context.publicDir, 'og-default.png');
await sharp(Buffer.from(svg))
  .composite([{ input: iconPng, left: 96, top: 550 - iconH }])
  .png()
  .toFile(output);
console.log(`[daybook] ${context.mode === 'content' ? '内容模式' : '主题模式'}：${path.relative(root, output)} written`);
