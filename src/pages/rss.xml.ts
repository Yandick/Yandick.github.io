import type { APIRoute, ImageMetadata } from 'astro'
import { getImage } from 'astro:assets'
import type { CollectionEntry } from 'astro:content'
import rss from '@astrojs/rss'
import type { Root } from 'mdast'
import { posix } from 'node:path'
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

import profile from '@/content/profile.json'
import { blogPostPath, getBlogCollection, sortMDByDate } from '@/server'

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/content/blog/**/*.{jpeg,jpg,png,gif,webp,avif,svg}'
)

async function renderContent(post: CollectionEntry<'blog'>, site: URL) {
  const sourceDirectory = posix.dirname(post.filePath?.replaceAll('\\', '/') ?? '')

  function resolveImageLinks() {
    return async (tree: Root) => {
      const pending: Promise<void>[] = []
      visit(tree, 'image', (node) => {
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(node.url)) return
        if (node.url.startsWith('/')) {
          node.url = new URL(node.url, site).href
          return
        }

        const path = posix.normalize(`/${sourceDirectory}/${node.url}`)
        const loadImage = images[path]
        if (loadImage) {
          pending.push(loadImage().then(async ({ default: image }) => {
            node.url = new URL((await getImage({ src: image })).src, site).href
          }))
        }
      })
      await Promise.all(pending)
    }
  }

  const html = await unified()
    .use(remarkParse)
    .use(resolveImageLinks)
    .use(remarkRehype)
    .use(rehypeStringify)
    .process(post.body)

  return String(html)
}

export const GET: APIRoute = async ({ site }) => {
  const posts = sortMDByDate(await getBlogCollection())
  const siteUrl = site ?? new URL(profile.siteUrl)

  return rss({
    title: profile.siteTitle,
    description: profile.siteTitle,
    site: siteUrl,
    trailingSlash: false,
    xmlns: { h: 'http://www.w3.org/TR/html4/' },
    stylesheet: '/scripts/pretty-feed-v3.xsl',
    items: await Promise.all(posts.map(async (post) => {
      const { title, description, publishDate, heroImage } = post.data
      const image = heroImage && await getImage({ src: heroImage.src })
      return {
        title,
        description,
        pubDate: publishDate,
        link: blogPostPath(post),
        customData: image ? `<h:img src="${new URL(image.src, siteUrl).href}" />` : undefined,
        content: await renderContent(post, siteUrl)
      }
    }))
  })
}
