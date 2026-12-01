// Core positive liberation philosophy and messaging across the app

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
    headline: 'You were never meant to live inside a click cycle.',
    subtext: 'Autoplay videos, flash deals, and endless feeds are built to keep your mind on a leash.',
  },
  {
    code: '02 / 04',
    headline: 'Consumerism thrives when you never pause to think.',
    subtext: 'Every notification pulls you back into someone else’s agenda. Stillness is how you unplug.',
  },
  {
    code: '03 / 04',
    headline: 'This app was built to set your mind free.',
    subtext: 'No feeds. No flash sales. No dopamine traps. Just quiet space to reclaim who you really are.',
  },
  {
    code: '04 / 04',
    headline: 'Push yourself. Break the chains one minute at a time.',
    subtext: 'Step out of the machine. See how long you can stay free.',
  },
]

export const MANIFESTO_LEAD =
  'Modern consumerism wants your mind locked in a loop of notifications, flash deals, and endless click cycles. This app was built to help you unplug — and set your mind free.'

export const MANIFESTO_BLOCKS: ManifestoBlock[] = [
  {
    number: '01',
    title: 'SEEING THE MATRIX',
    body: 'Corporate algorithms are engineered to keep you clicking, buying, and reacting on autopilot. They call it engagement; in reality, it is a cage built out of cheap dopamine and artificial urgency.',
  },
  {
    number: '02',
    title: 'BREAKING THE CHAINS',
    body: 'Every time you choose stillness over a notification or flash sale, you weaken the pull. That restless feeling in the first minute is not failure — it is the sound of old programming loosening its grip.',
  },
  {
    number: '03',
    title: 'AWAKENING WHO YOU ARE',
    body: 'Beyond the constant noise is the person you were meant to be — creative, grounded, and self-directed. Boredom is not emptiness; it is the doorway back to your own voice.',
  },
  {
    number: '04',
    title: 'PUSHING YOURSELF FURTHER',
    body: 'Start with thirty seconds. Then five minutes. Then an hour. Every quiet session is a victory of self-mastery — slowly breaking the chains of corporate agendas and proving your mind belongs to you.',
  },
]

export const PHILOSOPHY = {
  intro1: INTRO_SLIDES[0].headline,
  intro2: INTRO_SLIDES[1].headline,
  intro3: INTRO_SLIDES[3].headline,
  why: MANIFESTO_LEAD,
  encouragement:
    'Breathe through the restlessness. You are unplugging from the machine and reclaiming your mind.',
}

// Positive, empowering whisper shown beneath the clock during a session
export function getBoredomWhisper(seconds: number): string {
  if (seconds < 30) return 'UNPLUGGING FROM THE CLICK CYCLE...'
  if (seconds < 300) return 'FEEL THE CHAINS LOOSEN. KEEP GOING.'
  if (seconds < 900) return 'UNFETTERED. YOUR MIND IS WAKING UP.'
  if (seconds < 1800) return 'THE CORPORATE NOISE HAS NO HOLD HERE.'
  if (seconds < 3600) return 'DEEP CLARITY. YOU OWN YOUR ATTENTION.'
  if (seconds < 7200) return 'ONE HOUR FREE. PURE SELF-MASTERY.'
  return 'BEYOND THE MATRIX. TRULY FREE.'
}

// Positive post-session reflection encouraging the user to push further
export function getSessionVerdict(seconds: number): string {
  if (seconds < 30) {
    return 'Every journey out of the loop begins with a single step. Push past 30 seconds next time.'
  }
  if (seconds < 300) {
    return 'You started breaking the chains. Keep pushing — real freedom opens up past five minutes.'
  }
  if (seconds < 900) {
    return 'You stepped outside the click cycle and stayed steady. Your mind is growing stronger.'
  }
  if (seconds < 3600) {
    return 'Unfettered and present. You are reclaiming your attention from corporate noise.'
  }
  return 'True mental sovereignty. You are breaking free from the Matrix.'
}

// Retrieves a specific philosophy block
export function getPhilosophy(key: keyof typeof PHILOSOPHY) {
  return PHILOSOPHY[key]
}

// Inspiring prompts shown when a user taps during a session to prevent accidental exits
export const END_CONFIRM_MESSAGES: string[] = [
  'Accidental tap, or is the click cycle calling you back? Stay a little longer — you are doing great.',
  'Every extra second loosens the chains a little more. Push just a bit further if you can.',
  'The restlessness passes. Your freedom stays. Are you sure you want to stop right now?',
  'Your mind is unplugging from the noise. Give yourself a few more quiet seconds.',
  'Nothing on the feed can beat the clarity you are building right here. Keep going?',
]

export function pickEndConfirmMessage(): string {
  const idx = Math.floor(Math.random() * END_CONFIRM_MESSAGES.length)
  return END_CONFIRM_MESSAGES[idx]
}

