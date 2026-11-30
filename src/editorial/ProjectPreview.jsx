import { useState } from 'react'
import { Monitor, ZoomIn } from 'lucide-react'
import { ProjectLink } from './Shared'

export default function ProjectPreview({ project, lang }) {
  const [fullSize, setFullSize] = useState(false)
  const title = lang ? 'Screenshot display' : 'Tampilan tangkapan layar'
  return (
    <>
      <div className="preview-controls">
        <div className="actions" role="group" aria-label={title}>
          <button className="key" type="button" aria-pressed={!fullSize} onClick={() => setFullSize(false)}>
            <Monitor size={17} aria-hidden="true" /> {lang ? 'Fit to screen' : 'Pas layar'}
          </button>
          <button className="key" type="button" aria-pressed={fullSize} onClick={() => setFullSize(true)}>
            <ZoomIn size={17} aria-hidden="true" /> {lang ? 'Original size' : 'Ukuran asli'}
          </button>
        </div>
        <ProjectLink {...{ project, lang }} />
      </div>
      <div className={'zoom-image' + (fullSize ? ' original' : '')} tabIndex={fullSize ? 0 : undefined}
        role={fullSize ? 'region' : undefined} aria-label={fullSize ? title : undefined}>
        <img src={project.image} alt={project.alt[lang]} width={project.width} height={project.height} />
      </div>
      <p className="preview-caption">{lang ? 'Screenshot from the public project.' : 'Tangkapan layar proyek publik.'}
        {fullSize && (lang ? ' Scroll sideways if needed.' : ' Geser ke samping bila perlu.')}</p>
    </>
  )
}
