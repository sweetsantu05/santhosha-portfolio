import { profile } from './profile'

export type Experience = { company: string; title: string; location: string; period: string; periodShort: string; summary: string }

export const experience: Experience[] = [{
  company: 'Wise Work',
  title: 'Software Development Apprentice',
  location: 'Bengaluru, India',
  period: profile.formerPeriod,
  periodShort: profile.formerPeriodShort,
  summary: 'Former apprentice. Worked across backend API development, React interfaces, automation testing, application development, SQL data, and monitoring-related systems.',
}]
