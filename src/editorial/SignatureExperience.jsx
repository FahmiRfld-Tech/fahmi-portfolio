import { Plus } from 'lucide-react'
import PortfolioPhoto from './PortfolioPhoto'
import { photoFor } from '../content/photos'
import { formatDateRange } from './content'

export function FeaturedRoles({ roles, lang, open }) {
  const language = lang ? 'en' : 'id'
  return <div className="featured-roles" id="signature-focus">
    {roles.map((entry, index) => {
      const { internship, shortTitle } = entry
      const hasSpeaker = !internship && photoFor('speakerCard')
      return <button key={entry.role} type="button" aria-haspopup="dialog"
        className="featured-role" data-kind={internship ? 'internship' : 'residence'}
        data-photo={hasSpeaker ? '' : undefined} onClick={() => open('leadership', index)}>
        {internship
          ? <span className="greentech-wordmark" aria-hidden="true">CoE GreenTech</span>
          : <PortfolioPhoto name="speakerCard" {...{ lang }} className="feature-speaker" sizes="(max-width: 767px) 100vw, 380px" decorative />}
        <span className="featured-role-copy">
          {internship?.current && <span className="featured-current"><i aria-hidden="true" />{lang ? 'Now' : 'Saat ini'}</span>}
          <span className="featured-title">{shortTitle ?? entry.role}</span>
          <span className="featured-org">{entry.org[lang]}</span>
          <span className="featured-date">{formatDateRange(entry.date[lang])}</span>
          {internship?.summary && <span className="featured-summary">{internship.summary[language]}</span>}
          {internship?.highlights?.slice(0, 3).map((highlight, i) => <span className="featured-summary" key={i}>{highlight[language]}</span>)}
        </span>
        <span className="featured-open" aria-hidden="true"><Plus size={20} /></span>
      </button>
    })}
  </div>
}

export function ResidentGallery({ lang }) {
  const names = ['speakerCard', 'lobbyBlur'].filter(name => photoFor(name))
  if (!names.length) return null
  return <div className="resident-gallery">
    {names.map(name => <figure key={name}>
      <PortfolioPhoto {...{ name, lang }} className={name === 'lobbyBlur' ? 'gallery-lobby' : ''}
        sizes={name === 'speakerCard' ? '(max-width: 600px) 90vw, 560px' : '(max-width: 900px) 90vw, 768px'} />
      <figcaption>{photoFor(name).alt[lang]}</figcaption>
    </figure>)}
  </div>
}
