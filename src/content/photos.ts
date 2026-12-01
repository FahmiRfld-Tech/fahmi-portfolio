const files = import.meta.glob<string>('../assets/photos/derived/*.{jpg,webp}', {
  query: '?url&no-inline', import: 'default', eager: true,
})
type Variant = { file: string; width: number; height: number }
const manifests = import.meta.glob<Record<string, Variant[]>>('../assets/photos/derived/manifest.json', {
  import: 'default', eager: true,
})
const variants = manifests['../assets/photos/derived/manifest.json'] ?? {}

const portrait = [
  'Potret M. Fahmi Rifaldi berkacamata, berbaju hitam, di depan dinding tanaman.',
  'Portrait of M. Fahmi Rifaldi, wearing glasses and black clothing, in front of a plant wall.',
]
const descriptions = {
  portraitChip: { alt: portrait, focal: '50% 50%' },
  portraitCard: { alt: portrait, focal: '50% 43%' },
  speakerCard: {
    alt: [
      'M. Fahmi Rifaldi berbicara dengan mikrofon di podium Telkom University, mengenakan rompi Senior Residents.',
      'M. Fahmi Rifaldi speaking into a microphone at a Telkom University podium, wearing a Senior Residents vest.',
    ],
    focal: '50% 44%',
  },
  lobbyBlur: {
    alt: [
      'M. Fahmi Rifaldi berbicara di lobi asrama kepada sekelompok orang; wajah mereka sengaja diburamkan.',
      'M. Fahmi Rifaldi speaking in a dormitory lobby to a group of people; their faces are intentionally blurred.',
    ],
    focal: '50% 50%',
  },
}

export function photoFor(name: keyof typeof descriptions) {
  const sources = (variants[name] ?? []).map(({ file, width, height }) => ({
    width, height,
    webp: files['../assets/photos/derived/' + file + '.webp'],
    jpg: files['../assets/photos/derived/' + file + '.jpg'],
  })).filter(({ webp, jpg }) => webp && jpg)
  const largest = sources.at(-1)
  if (largest) return { ...descriptions[name], sources, ...largest }
}
