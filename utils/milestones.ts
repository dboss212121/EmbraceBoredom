// Milestone encouragement tiers for boredom liberation sessions

export interface MilestoneTier {
  seconds: number
  label: string
  messages: string[]
}

export const MILESTONE_TIERS: MilestoneTier[] = [
  {
    seconds: 30,
    label: '30 SECONDS',
    messages: [
      'You are starting to feel the chains break.',
      'The first pull of the click cycle just lost its grip.',
      'Thirty seconds of real freedom. Keep breathing.',
      'No notifications. No noise. Your mind is waking up.',
    ],
  },
  {
    seconds: 60, // 1 minute
    label: '1 MINUTE',
    messages: [
      'One full minute unplugged. You are already stronger than the scroll.',
      'Sixty seconds without a single hit of cheap dopamine. Keep pushing.',
      'The chains are cracking. Stay right here — your mind is clearing.',
      'One minute free from corporate noise. You’ve got this.',
    ],
  },
  {
    seconds: 120, // 2 minutes
    label: '2 MINUTES',
    messages: [
      'Two minutes of stillness. The itch to click is losing its power.',
      'You are stepping further outside the loop with every breath.',
      'Two minutes completely unbound. Notice how quiet things feel.',
      'Keep going — you are training your mind to answer only to you.',
    ],
  },
  {
    seconds: 300, // 5 minutes
    label: '5 MINUTES',
    messages: [
      'This is who you were meant to be — unfettered by electronic temptation.',
      'Five minutes outside the feed. The corporate noise is fading.',
      'You just outlasted the algorithm. Feel how quiet your mind can be.',
      'The chains are loosening. Your attention belongs to you again.',
    ],
  },
  {
    seconds: 600, // 10 minutes
    label: '10 MINUTES',
    messages: [
      'Ten minutes unplugged. The click cycle has no hold on you right now.',
      'You are reclaiming your focus one quiet minute at a time.',
      'Ten minutes free from flash deals, feeds, and noise. Real strength.',
      'Your own thoughts are leading again. Push even further.',
    ],
  },
  {
    seconds: 900, // 15 minutes
    label: '15 MINUTES',
    messages: [
      'Fifteen minutes free from flash deals and endless scrolls.',
      'Your own thoughts are taking back the wheel.',
      'The artificial urgency is gone. Only clarity remains.',
      'You are rewiring your mind for freedom, one quiet minute at a time.',
    ],
  },
  {
    seconds: 1800, // 30 minutes
    label: '30 MINUTES',
    messages: [
      'Half an hour completely unplugged. Few ever reach this kind of peace.',
      'Consumerism cannot sell to a mind that is already whole.',
      'Thirty minutes of pure mental sovereignty. Keep pushing.',
      'The static is gone — this is what true presence feels like.',
    ],
  },
  {
    seconds: 3600, // 1 hour
    label: '1 HOUR',
    messages: [
      'One full hour unbound. You have outgrown the dopamine trap.',
      'An hour of silence in a world built to keep you clicking.',
      'Your focus is no longer for sale. You are truly waking up.',
      'One hour free from the machine. Incredible self-mastery.',
    ],
  },
  {
    seconds: 7200, // 2 hours
    label: '2 HOURS',
    messages: [
      'Two hours untouched by corporate agendas. Your mind is your own.',
      'Deep clarity unlocked. Nothing on a screen could ever give you this.',
      'Two hours of total stillness — you are breaking the cycle for good.',
      'Unshakable. Unplugged. Completely free.',
    ],
  },
  {
    seconds: 86400, // 1 day
    label: '1 DAY',
    messages: [
      'Twenty-four hours beyond the machine. You have reclaimed your life.',
      'A full day free from click cycles and digital chains. Legendary.',
      'One whole day of pure mental freedom. The veil is lifting.',
      'You proved no feed or notification owns your time.',
    ],
  },
  {
    seconds: 864000, // 10 days
    label: '10 DAYS',
    messages: [
      'You did it. You have broken out of the Matrix and your mind is free.',
      'Ten days untouched by the machine. You did it — your mind is completely free.',
      'The chains are dust. You have broken out of the Matrix and reclaimed your mind.',
    ],
  },
]

// Backwards-compatible array of milestone second thresholds
export const MILESTONES = MILESTONE_TIERS.map(t => t.seconds)

// Checks if a given time hits a milestone
export function checkMilestone(seconds: number): boolean {
  return MILESTONES.includes(seconds)
}

// Returns a random encouragement message for a milestone tier
export function pickMilestoneMessage(tier: MilestoneTier): string {
  const idx = Math.floor(Math.random() * tier.messages.length)
  return tier.messages[idx]
}

// Finds the highest newly crossed milestone at or below `seconds` that hasn't fired yet
export function getNextTriggeredMilestone(
  seconds: number,
  alreadyTriggered: Set<number>
): { seconds: number; label: string; message: string } | null {
  let matched: MilestoneTier | null = null

  for (const tier of MILESTONE_TIERS) {
    if (seconds >= tier.seconds && !alreadyTriggered.has(tier.seconds)) {
      matched = tier
    }
  }

  if (!matched) return null

  return {
    seconds: matched.seconds,
    label: matched.label,
    message: pickMilestoneMessage(matched),
  }
}
