// Core counterculture philosophy and messaging across the app

export interface IntroSlide {
  code: string
  headline: string
  subtext: string
}

export interface ManifestoBlock {
  number: string
  title: string
  body: string
}

export const INTRO_SLIDES: IntroSlide[] = [
  {
    code: '01 / 04',
    headline: 'Every app on your phone is built to hijack your mind.',
    subtext: 'Infinite feeds. Algorithmic bait. Manufactured urgency.',
  },
  {
    code: '02 / 04',
    headline: 'They bet you cannot sit still for sixty seconds.',
    subtext: 'Every spare moment has been monetized into cheap dopamine.',
  },
  {
    code: '03 / 04',
    headline: 'This app gives you nothing.',
    subtext: 'No feed. No likes. No noise. Just a clock and your own thoughts.',
  },
  {
    code: '04 / 04',
    headline: 'How long can you stay bored before you break?',
    subtext: 'Reclaim your attention. Enter the void.',
  },
]

export const MANIFESTO_LEAD =
  'Your attention is the most harvested resource on earth. In a world engineered to keep you numb and scrolling, doing nothing is an act of rebellion.'

export const MANIFESTO_BLOCKS: ManifestoBlock[] = [
  {
    number: '01',
    title: 'THE DOPAMINE SLOT MACHINE',
    body: 'Pull to refresh. Autoplay next. Short-form loops calibrated to the millisecond. Instant gratification does not cure boredom — it destroys your tolerance for reality.',
  },
  {
    number: '02',
    title: 'THE FIRST 30 SECONDS',
    body: 'At first, silence feels like withdrawal. Your thumb twitches for a feed, a message, any hit of noise. That restlessness is not a flaw — it is the detox. Stay past the itch.',
  },
  {
    number: '03',
    title: 'WHERE ORIGINAL THOUGHT LIVES',
    body: 'No breakthrough was ever born mid-scroll. When you starve your brain of cheap stimulation, the static clears and your own signal finally comes back online.',
  },
  {
    number: '04',
    title: 'NO TRICKS. JUST THE CLOCK.',
    body: 'No streaks to buy. No confetti. No notifications begging you to come back. Just a black screen, a ticking second hand, and one honest test: how long can you sit with yourself before you tap out?',
  },
]

export const PHILOSOPHY = {
  intro1: INTRO_SLIDES[0].headline,
  intro2: INTRO_SLIDES[1].headline,
  intro3: INTRO_SLIDES[3].headline,
  why: MANIFESTO_LEAD,
  encouragement:
    'Stay with the stillness. Let the itch rise and pass. You are taking your mind back.',
}

// Dynamic whisper shown while enduring a boredom session
export function getBoredomWhisper(seconds: number): string {
  if (seconds < 15) return 'DO NOT REACH FOR ANYTHING.'
  if (seconds < 45) return 'THE ITCH IS PEAKING. STAY.'
  if (seconds < 90) return 'MOST PEOPLE ALREADY BROKE.'
  if (seconds < 180) return 'THE STATIC IS FADING.'
  if (seconds < 300) return 'YOU OWN THIS MINUTE.'
  if (seconds < 600) return 'PURE STILLNESS. KEEP GOING.'
  return 'UNBREAKABLE.'
}

// Post-session verdict challenging the user to go longer
export function getSessionVerdict(seconds: number): string {
  if (seconds < 15) return 'The algorithm won that round. Sit longer next time.'
  if (seconds < 60) return 'You felt the itch. Push past a full minute next.'
  if (seconds < 180) return 'Longer than most can bear without a feed.'
  if (seconds < 300) return 'The noise broke before you did.'
  return 'Rare stillness. Your attention belongs to you.'
}

// Retrieves a specific philosophy block
export function getPhilosophy(key: keyof typeof PHILOSOPHY) {
  return PHILOSOPHY[key]
}
