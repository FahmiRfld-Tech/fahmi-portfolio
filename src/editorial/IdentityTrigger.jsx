import { Zap } from 'lucide-react'

export function IdentityTrigger({ lang, onClick, className = '' }) {
  return <button type="button" className={'key identity-trigger ' + className} aria-haspopup="dialog" onClick={onClick}>
    <Zap size={15} aria-hidden="true" />{lang ? '15s Vibe Pass' : 'Kenalan 15 Detik'}
  </button>
}
