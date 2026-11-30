export const experienceFilters = {
  all: ['Semua', 'All'],
  technical: ['Teknis', 'Technical'],
  leadership: ['Kepemimpinan', 'Leadership'],
  community: ['Komunitas', 'Community'],
}

// Reorder this list to change both the chapter and its dossier deck.
export const experienceOrder = [
  ['Project Manager & Full-Stack Lead', ['technical', 'leadership', 'community']],
  ['Web & Digital Systems Intern', ['technical']],
  ['Freelance Multimedia & Digital Strategist', ['technical']],
  ['Technical Practicum Lab Coordinator', ['technical', 'leadership']],
  ["Head of Boys' Dormitory & Vice Chair Senior Resident XIII", ['leadership', 'community']],
  ['Head of Advocacy & Student Welfare Dept.', ['leadership', 'community']],
  ['Project Leader — Dorm Olympic 2025', ['leadership', 'community']],
]

export function orderExperience(roles) {
  return experienceOrder.map(([title]) => roles.find(entry => entry.role === title))
}
