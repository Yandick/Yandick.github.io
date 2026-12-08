import { dateLocale, dateOptions } from '@/site-config'

const dateFormat = new Intl.DateTimeFormat(dateLocale, dateOptions)

export function getFormattedDate(
  date: string | number | Date,
  options?: Intl.DateTimeFormatOptions
) {
  if (typeof options !== 'undefined') {
    return new Date(date).toLocaleDateString(dateLocale, {
      ...dateOptions,
      ...options
    })
  }

  return dateFormat.format(new Date(date))
}
