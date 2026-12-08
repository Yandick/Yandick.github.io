import { getRelativeLocaleUrl } from 'astro:i18n'

export function sitePath(locale: string | undefined, path: string) {
  return getRelativeLocaleUrl(locale === 'en' ? 'en' : 'zh', path).replace(/\/$/, '') || '/'
}
