export const humanEssay = {
  category: 'personal essay',
  title: 'still figuring things out.',
  author: 'Santhosha Mohananda',
  published: 'dec 08, 2026',
  paragraphs: [
    { type: 'greeting', text: 'hey,' },
    { text: "i'm still figuring things out. i don't think becoming a software engineer happens the moment you finish a degree. for me, it has been a process of building things, getting stuck, asking questions, and slowly understanding problems that once seemed impossible." },
    { text: 'sometimes the smallest things take the longest to understand. a bug that refuses to disappear, an algorithm that makes no sense at first, or a feature that works differently from what i expected.' },
    { quote: 'progress is not always obvious while you’re making it.' },
    { text: 'but there is something satisfying about returning to a problem and realizing that i understand a little more than i did yesterday.' },
    { text: "outside of software, i've also completed a half marathon. running and learning to code have something in common: progress is not always obvious while you're making it. sometimes you just have to keep showing up." },
    { text: "i'm interested in what happens when curiosity meets consistency. not knowing everything is part of the process, and there is still a lot that i want to understand." },
    { text: "i completed my MCA in december 2024, then spent a year as a software development apprentice at Wise Work. right now, i'm working through data structures and algorithms, building personal projects, and looking for the next opportunity to work with people who care about building good software." },
    { text: 'this website is a small collection of things i have worked on, things i am learning, and parts of who i am.' },
    { quote: 'i hope it keeps changing as i do.' },
    { text: "if you've made it this far,\nthank you for reading." },
  ],
} as const

export const humanArtwork = [
  { src: '/artwork/art-08.jpg', alt: 'Eye painting by Santhosha’s brother', title: 'eye', credit: 'artwork by my brother' },
  { src: '/artwork/goldfish-original.jpg', alt: 'Goldfish painting by Santhosha’s brother', title: 'goldfish', credit: 'artwork by my brother' },
]

const words = humanEssay.paragraphs.map((part) => 'text' in part ? part.text : 'quote' in part ? part.quote : '').join(' ').trim().split(/\s+/).length
export const humanWordCount = words
export const humanReadingMinutes = Math.max(1, Math.ceil(words / 200))
