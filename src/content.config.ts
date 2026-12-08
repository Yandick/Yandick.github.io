import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

function removeDupsAndLowerCase(array: string[]) {
  if (!array.length) return array
  const lowercaseItems = array.map((str) => str.toLowerCase())
  const distinctItems = new Set(lowercaseItems)
  return Array.from(distinctItems)
}

const blogSchema = ({ image }: import('astro:content').SchemaContext) =>
  z.object({
    // Required
    title: z.string().min(1),
    description: z.string().default(''),
    publishDate: z.coerce.date(),
    // Optional
    slug: z.string().optional(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z
      .object({
        src: image(),
        alt: z.string().optional(),
        inferSize: z.boolean().optional(),
        width: z.number().optional(),
        height: z.number().optional(),

        color: z.string().optional()
      })
      .optional(),
    tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
    category: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
    language: z.string().optional(),
    draft: z.boolean().default(false),
    // Integrations
    pixivLink: z.string().optional()
  })

const blog = defineCollection({
  loader: glob({ base: './content/blog', pattern: ['**/*.{md,mdx}', '!**/*-en.{md,mdx}'] }),
  schema: blogSchema
})

const blogEn = defineCollection({
  loader: glob({ base: './content/blog', pattern: '**/*-en.{md,mdx}' }),
  schema: blogSchema
})

export const collections = { blog, blogEn }
