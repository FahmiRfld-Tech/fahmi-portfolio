import { photoFor } from '../content/photos'

export default function PortfolioPhoto({ name, lang, className = '', sizes, eager = false, decorative = false }) {
  const photo = photoFor(name)
  if (!photo) return null
  const srcSet = format => photo.sources.map(source => source[format] + ' ' + source.width + 'w').join(', ')
  return <picture className={'portfolio-photo ' + className}>
    <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
    <img src={photo.jpg} srcSet={srcSet('jpg')} sizes={sizes} alt={decorative ? '' : photo.alt[lang]}
      width={photo.width} height={photo.height} decoding="async" loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined} style={{ objectPosition: photo.focal }} />
  </picture>
}
