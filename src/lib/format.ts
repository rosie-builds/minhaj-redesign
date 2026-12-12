import type { Loc } from './types'

export const money = (amount: number, lang: 'ar' | 'en') =>
  lang === 'ar'
    ? `${amount.toLocaleString('en-US')} ج.م`
    : `EGP ${amount.toLocaleString('en-US')}`

export const num = (value: number) => value.toLocaleString('en-US')

export const pct = (done: number, total: number) =>
  total === 0 ? 0 : Math.round((done / total) * 100)

export const dateLabel = (iso: string, lang: 'ar' | 'en') => {
  const d = new Date(iso)
  return d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export const timeLabel = (iso: string, lang: 'ar' | 'en') =>
  new Date(iso).toLocaleTimeString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })

export const minutes = (m: number, lang: 'ar' | 'en') =>
  lang === 'ar' ? `${num(m)} دقيقة` : `${num(m)} min`

export const pick = (value: Loc, lang: 'ar' | 'en') => (lang === 'ar' ? value.ar : value.en)

/** asset path that also works from a GitHub Pages sub-path */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
