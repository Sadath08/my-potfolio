export const PROJECT_CATEGORIES = [
  'Artificial Intelligence',
  'Machine Learning',
  'Web Development',
  'Cybersecurity',
  'Data Science',
  'Other',
]

export const PROJECT_FILTER_CATEGORIES = ['All Projects', ...PROJECT_CATEGORIES]

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Backend Development',
  'Frontend Development',
  'AI / Machine Learning',
  'Security',
  'Databases',
  'Cloud and DevOps',
  'Data Science',
  'Development Tools',
]

export const CERTIFICATION_KINDS = [
  'certification',
  'course',
  'achievement',
  'hackathon',
  'award',
  'competition',
]

export const DEFAULT_PROFILE_IMAGE = '/profile.png'

export const ROTATING_TITLES = [
  'AI Engineer',
  'Full-Stack Developer',
  'LLM & RAG Developer',
  'Software Engineer',
]

export function buildMailtoHref(email = 'sadaths640@gmail.com') {
  const target = (email || '').trim()
  if (!target) return ''
  const subject = encodeURIComponent('Professional Inquiry — Portfolio Contact')
  const body = encodeURIComponent(
    'Hello Syed,\n\nI came across your portfolio and would like to connect with you regarding a professional opportunity.\n\nBest regards,',
  )
  return `mailto:${target}?subject=${subject}&body=${body}`
}
