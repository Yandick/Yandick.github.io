import type { Icons } from '@/libs/icons'

export type { BaseCardProps, CardProps } from './components'

export interface SiteMeta {
  title: string
  description?: string
  ogImage?: string | undefined
  articleDate?: string | undefined
}

export type CardListData = {
  title: string
  list: CardList
}

export type CardList = {
  title: string
  link?: string
  children?: CardList
}[]

export type TimelineEvent = {
  date: string
  content: string
}

export type iconsType = keyof typeof Icons

export { socialLinks } from './constants'
