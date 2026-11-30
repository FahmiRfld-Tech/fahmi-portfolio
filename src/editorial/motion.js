import { useSyncExternalStore } from 'react'

const reducedMotion = '(prefers-reduced-motion: reduce)'
const enhancedMotion = '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

function subscribe(listener) {
  const media = matchMedia(reducedMotion)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

export function useReducedMotionPreference() {
  return useSyncExternalStore(subscribe, () => matchMedia(reducedMotion).matches, () => true)
}

export function enhancedMotionMedia() {
  return matchMedia(enhancedMotion)
}
