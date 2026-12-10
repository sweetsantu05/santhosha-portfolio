export type Testimonial = {
  quote: string
  name: string
  role: string
  verified: boolean
  linkedinUrl?: string
}

// These are explicitly fictional layout fixtures. Production filters them out.
export const testimonials: Testimonial[] = [
  { quote: 'He approaches technical problems thoughtfully and shows a willingness to learn.', name: 'Reviewer A', role: 'sample design preview', verified: false },
  { quote: 'He pays attention to details and considers how different parts of an application work together.', name: 'Reviewer B', role: 'sample design preview', verified: false },
  { quote: 'He is curious about new technologies and tries to understand the reasons behind implementation decisions.', name: 'Reviewer C', role: 'sample design preview', verified: false },
  { quote: 'He takes feedback seriously and continues improving his technical skills through practical work.', name: 'Reviewer D', role: 'sample design preview', verified: false },
]

export function visibleTestimonials(development = import.meta.env.DEV) {
  return development ? testimonials : testimonials.filter(item => item.verified)
}
