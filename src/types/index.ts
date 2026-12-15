export type CarModel = {
  slug: string
  name: string
  type: string
  image: string
  gallery: string[]
  galleryUrl: string
  year: number
  priceFrom: number
  sourceUrl: string
  colors: string[]
  status?: string
  position?: string
  tag?: string
}

export type CarTrim = {
  name: string
  price: number
  features: string[]
  colors?: string[]
  image?: string
}
