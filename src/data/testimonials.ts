export type Testimonial = {
  quote: string
  role?: string
  verified: boolean
}

// Keep entries centralized. Only owner-approved, genuine quotations may be marked verified.
// Anonymous publication stores only the quotation and an optional professional role.
export const testimonials: Testimonial[] = [
  { quote: 'He approaches technical problems thoughtfully and shows a willingness to learn.', verified: false },
  { quote: 'He pays attention to details and considers how different parts of an application work together.', verified: false },
  { quote: 'He is curious about new technologies and tries to understand the reasons behind implementation decisions.', verified: false },
  { quote: 'He takes feedback seriously and continues improving his technical skills through practical work.', verified: false },
]

export function visibleTestimonials(development = import.meta.env.DEV) {
  return development ? testimonials : testimonials.filter(item => item.verified)
}
