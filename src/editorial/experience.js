import { internship } from '../content/internship.ts'

export const experienceFilters = {
  all: ['Semua', 'All'],
  technical: ['Teknis', 'Technical'],
  leadership: ['Kepemimpinan', 'Leadership'],
  community: ['Komunitas', 'Community'],
}

// Reorder this list to change both the chapter and its dossier deck.
export const experienceOrder = [
  ['Web & Digital Systems Intern', ['technical']],
  ["Head of Boys' Dormitory & Vice Chair Senior Resident XIII", ['leadership', 'community']],
  ['Technical Practicum Lab Coordinator', ['technical', 'leadership']],
  ['Freelance Multimedia & Digital Strategist', ['technical']],
  ['Project Manager & Full-Stack Lead', ['technical', 'leadership', 'community']],
  ['Head of Advocacy & Student Welfare Dept.', ['leadership', 'community']],
  ['Project Leader — Dorm Olympic 2025', ['leadership', 'community']],
]

export function orderExperience(roles) {
  return experienceOrder.map(([title, tags], index) => {
    const entry = roles.find(role => role.role === title)
    if (index === 0) return {
      ...entry, tags, featured: true, internship,
      date: internship.current ? ['2025 – Sekarang', '2025 – Present'] : entry.date,
    }
    if (index === 1) return { ...entry, tags, featured: true, shortTitle: 'Vice Chair Senior Resident XIII' }
    return { ...entry, tags }
  })
}
