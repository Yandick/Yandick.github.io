import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwind from '@astrojs/tailwind'
import { defineConfig } from 'astro/config'
import rehypeExternalLinks from 'rehype-external-links'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'

import { remarkAddZoomable, remarkReadingTime } from './src/plugins/remark-plugins.ts'
import rehypeAutolinkHeadings from './src/plugins/rehype-auto-link-headings.ts'
import {
  addCopyButton,
  addLanguage,
  addTitle,
  transformerNotationDiff,
  transformerNotationHighlight,
  updateStyle
} from './src/plugins/shiki-transformers.ts'
import profile, { zoomClass } from './src/site.config.ts'

export default defineConfig({
  site: profile.siteUrl,
  output: 'static',
  trailingSlash: 'never',
  scopedStyleStrategy: 'where',
  i18n: {
    locales: ['zh', 'en'],
    defaultLocale: 'zh',
    routing: { prefixDefaultLocale: false }
  },
  integrations: [sitemap(), mdx({ optimize: true }), tailwind({ applyBaseStyles: false })],
  prefetch: true,
  server: { host: true },
  markdown: {
    remarkPlugins: [
      remarkMath,
      remarkGfm,
      [remarkAddZoomable, { className: zoomClass }],
      remarkReadingTime
    ],
    rehypePlugins: [
      rehypeHeadingIds,
      [rehypeKatex, {}],
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: { className: ['anchor'] },
          content: { type: 'text', value: '#' }
        }
      ],
      [
        rehypeExternalLinks,
        {
          content: { type: 'text', value: ' ↗' },
          target: '_blank',
          rel: ['nofollow', 'noopener', 'noreferrer']
        }
      ]
    ],
    remarkRehype: {
      footnoteLabel: '脚注',
      footnoteBackLabel: '返回内容',
      footnoteBackContent: '↑'
    },
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      transformers: [
        transformerNotationDiff(),
        transformerNotationHighlight(),
        updateStyle(),
        addTitle(),
        addLanguage(),
        addCopyButton(2000)
      ]
    }
  }
})
