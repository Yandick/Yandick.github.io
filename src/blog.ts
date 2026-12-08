import { getCollection, type CollectionEntry } from 'astro:content'

export type BlogPostEntry = CollectionEntry<'blog' | 'blogEn'>
type Locale = 'zh' | 'en'

export interface BlogListPage {
  kind: 'list'
  posts: BlogPostEntry[]
  categories: string[]
  category?: string
  listPath: string
  paginationPath: string
  currentPage: number
  lastPage: number
}

export type BlogRoute = BlogListPage | {
  kind: 'post'
  post: BlogPostEntry
  posts: BlogPostEntry[]
}

type StaticBlogPath = { params: { id: string | undefined }; props: { route: BlogRoute } }

const pageSize = 15
const categoryLabels = new Map([
  ['research', 'Research'],
  ['tech', 'Technical'],
  ['daily', 'Daily Life'],
  ['journal', 'Month Journal']
])

const isVisible = ({ data }: BlogPostEntry) => import.meta.env.DEV || !data.draft

function blogPostSlug(post: BlogPostEntry) {
  return post.collection === 'blogEn' && !post.data.slug
    ? post.id.replace(/\/index-en$|-en$/, '')
    : post.id
}

export function blogPostPath(post: BlogPostEntry) {
  return '/blog/' + blogPostSlug(post).split('/').map(encodeURIComponent).join('/')
}

export function blogCategoryLabel(category: string) {
  return categoryLabels.get(category) ?? category.replaceAll('-', ' ').replace(/^\w/, (letter) => letter.toUpperCase())
}

export function blogCategoryPath(category: string) {
  return categoryLabels.has(category) ? `/blog/${category}` : `/blog/category/${category}`
}

export function sortMDByDate<T extends BlogPostEntry>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const updated = (b.data.updatedDate?.valueOf() ?? 0) - (a.data.updatedDate?.valueOf() ?? 0)
    return updated || b.data.publishDate.valueOf() - a.data.publishDate.valueOf()
  })
}

export function getBlogCollection() {
  return getCollection('blog', isVisible)
}

export async function getBlogPaths(locale: Locale): Promise<StaticBlogPath[]> {
  const [chinese, english] = await Promise.all([
    getBlogCollection(),
    getCollection('blogEn', isVisible)
  ])
  const [preferred, fallback] = locale === 'en' ? [english, chinese] : [chinese, english]
  const bySlug = new Map<string, BlogPostEntry>()
  for (const post of [...fallback, ...preferred]) {
    bySlug.set(blogPostSlug(post), post)
  }
  const posts = sortMDByDate([...bySlug.values()])
  const categoryBySlug = new Map<string, string>()
  for (const post of [...english, ...chinese]) {
    if (post.data.category) categoryBySlug.set(blogPostSlug(post), post.data.category)
  }
  const categories = [...new Set(categoryBySlug.values())]
  const postsInCategory = (category: string) =>
    posts.filter((post) => categoryBySlug.get(blogPostSlug(post)) === category)
  const orderedCategories = [
    ...[...categoryLabels.keys()].filter((name) => categories.includes(name)),
    ...categories.filter((name) => !categoryLabels.has(name)).sort()
  ]

  function listPages(list: BlogPostEntry[], category?: string): StaticBlogPath[] {
    const listPath = category ? blogCategoryPath(category) : '/blog'
    const paginationPath = category ? listPath : '/blog/page'
    const lastPage = Math.max(1, Math.ceil(list.length / pageSize))
    return Array.from({ length: lastPage }, (_, index) => {
      const currentPage = index + 1
      const path = index === 0 ? listPath : `${paginationPath}/${currentPage}`
      return {
        params: { id: path.slice('/blog/'.length) || undefined },
        props: {
          route: {
            kind: 'list',
            posts: list.slice(index * pageSize, currentPage * pageSize),
            categories: orderedCategories,
            category,
            listPath,
            paginationPath,
            currentPage,
            lastPage
          }
        }
      }
    })
  }

  const lists = [
    ...listPages(posts),
    ...orderedCategories.flatMap((category) => listPages(postsInCategory(category), category))
  ]
  const listIds = new Set(lists.map(({ params }) => params.id))
  const articles: StaticBlogPath[] = posts.map((post) => {
    const id = blogPostSlug(post)
    if (listIds.has(id)) {
      throw new Error(`Blog post "${post.filePath}" conflicts with the list at /blog/${id}. Choose a different filename or slug.`)
    }
    const category = categoryBySlug.get(id)
    const related = category ? postsInCategory(category) : posts
    return { params: { id }, props: { route: { kind: 'post', post, posts: related } } }
  })
  return [...lists, ...articles]
}
