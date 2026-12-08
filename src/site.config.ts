import profile from '../content/profile.json'

export const typography = 'break-words prose prose-axi dark:prose-invert dark:prose-axi prose-headings:font-medium'
export const dateLocale = 'en-US'
export const dateOptions = { day: 'numeric', month: 'short', year: 'numeric' } as const
export const zoomClass = 'zoomable'
export const npmCDN = 'https://cdn.jsdelivr.net/npm'
export const share = ['weibo', 'x', 'bluesky'] as const

export default profile
