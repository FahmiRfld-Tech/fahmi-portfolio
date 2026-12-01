type Pair = [string, string]

export type Proof = {
  method: Pair
  sample: Pair
  date: string
  sourceUrl?: string
}

export const evidenceLedger: { number: Pair; label: Pair; proof?: Proof }[] = [
  { number: ['<100 ms', '<100 ms'], label: ['Respons cache semantik', 'Semantic cache response'] },
  { number: ['2 jam → 4 menit', '2 hours → 4 min'], label: ['Waktu edit klip video', 'Video clip editing time'] },
  { number: ['3.000+', '3,000+'], label: ['Penghuni asrama dipimpin', 'Dorm residents led'] },
]
