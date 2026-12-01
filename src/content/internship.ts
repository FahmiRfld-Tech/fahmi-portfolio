type Localized = { id: string; en: string }

export const internship: {
  current: boolean
  summary?: Localized
  highlights?: Localized[]
} = { current: true }
