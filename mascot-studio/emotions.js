export const BASE = {
  headX: 0, headY: 0, headRot: 0, headBob: 4,
  earL: 0, earR: 0,
  whisker: 0.4,
  eyeX: 0, eyeY: 4, eyeScale: 1,
  eyeHappy: 0, eyeWide: 0, eyeClosed: 0,
  scan: 0,
  glassesY: 0, glassesRot: 0, shine: 0,
  mouth: 0, mouthCurve: 10, talk: 0, gasp: 0,
  blush: 0, sweat: 0,
  bookY: 0, bookRot: 0, bookOp: 1, pageFlip: 0,
  pawLX: 0, pawLY: 0, pawRX: 0, pawRY: 0, pawRRot: 0, wave: 0,
  bang: 0, question: 0, zzz: 0, bulb: 0, dots: 0, dotRun: 0, hearts: 0, sparkle: 0,
  bodyRot: 0, floatAmp: 6, floatSpeed: 1.1, shake: 0,
  neck: 1,
  nose: 1,
  bubble: 0, gesture: 0,
  heartEyes: 0, catMouth: 0, hug: 0, sway: 0,
  errBook: 0, pupils: 0, wavy: 0, sweat2: 0, shiver: 0,
};

export const ORDER = ['reading', 'happy', 'talking', 'thinking', 'idea', 'asking', 'surprised', 'sleepy', 'love', 'error'];

export const EMOTIONS = {
  reading: {
    label: 'Reading',
    description: 'Nose in the book like the logo: eyes follow the lines, pages turn.',
    blink: { every: 4.5, duration: 0.16 },
    values: { eyeY: 14, scan: 1, pageFlip: 1, headY: 6, headRot: -2, headBob: 2, floatAmp: 3, floatSpeed: 0.9, neck: 0 },
  },
  happy: {
    label: 'Happy',
    description: 'Book down, happy ^ ^ eyes, pink cheeks.',
    blink: { every: 4, duration: 0.18 },
    values: {
      eyeHappy: 1, blush: 1, mouth: 1, mouthCurve: 14,
      earL: -6, earR: 6, bookY: 70, bookRot: 3, pawLY: -6,
      headBob: 6, headY: -6, floatAmp: 9, floatSpeed: 1.4, sparkle: 0.5, nose: 0,
    },
  },
  talking: {
    label: 'Talking',
    description: 'Explaining a lesson: real phrases with pauses, a speech bubble filling up, paw gestures on the stressed words.',
    blink: { every: 3.2, duration: 0.16 },
    values: {
      mouth: 1, talk: 1, nose: 0, bubble: 1, gesture: 1,
      headBob: 2, headRot: -4, headX: -8, eyeY: -2, eyeX: 8,
      earL: -6, earR: 8, whisker: 0.6,
      bookY: 120, bookRot: -10, pawLX: 20, pawLY: -10,
      pawRX: 60, pawRY: -250, pawRRot: -24,
      floatAmp: 4, floatSpeed: 1.2,
    },
  },
  thinking: {
    label: 'Thinking',
    description: 'Paw on the chin, eyes up; three dots hop above the head.',
    blink: { every: 5, duration: 0.2 },
    values: {
      headRot: -8, headX: -10, headY: -4, headBob: 1.5,
      eyeX: 22, eyeY: -14, mouth: 0.6, mouthCurve: -2,
      bookY: 90, bookRot: 6, pawRX: -230, pawRY: -190, pawRRot: -24,
      dots: 1, dotRun: 1, whisker: 0.2, floatAmp: 4, floatSpeed: 0.8, neck: 0,
    },
  },
  idea: {
    label: 'Idea',
    description: 'A light bulb pops on; wide eyes, glasses glint.',
    blink: { every: 3.5, duration: 0.16 },
    values: {
      bulb: 1, sparkle: 1, eyeWide: 1, shine: 1, mouth: 1, mouthCurve: 12,
      earL: -10, earR: 10, headY: -14, bookY: 40,
      pawRX: 60, pawRY: -230, pawRRot: -30, floatAmp: 8, floatSpeed: 1.5, nose: 0,
    },
  },
  asking: {
    label: 'Asking',
    description: 'Head tilted, one ear up; a question mark appears.',
    blink: { every: 3, duration: 0.2 },
    values: {
      question: 1, headRot: 10, headX: 8, headY: -6, eyeScale: 1.15,
      earL: -12, earR: 4, mouth: 0.7, mouthCurve: 2, bookY: 50, bookRot: -3,
      floatAmp: 6, floatSpeed: 1.3, nose: 0,
    },
  },
  surprised: {
    label: 'Surprised',
    description: 'The "!" from the logo: eyes go round, glasses slip.',
    blink: { every: 6, duration: 0.12 },
    values: {
      bang: 1, eyeWide: 1, eyeScale: 1.1, gasp: 1, glassesY: 16, glassesRot: -3,
      earL: -14, earR: 14, headY: -18, bookY: -24, bookRot: -2, whisker: 1,
      floatAmp: 3, floatSpeed: 2, nose: 0,
    },
  },
  sleepy: {
    label: 'Sleepy',
    description: 'Late-night revision: heavy eyes, glasses down, Zs drift away.',
    blink: { every: 2.8, duration: 1.4 },
    values: {
      eyeClosed: 1, headRot: 9, headY: 22, headX: 6, headBob: 1, glassesY: 24, glassesRot: 4,
      earL: 8, earR: -8, zzz: 1, bookY: 50, bookRot: 9, whisker: 0.1,
      floatAmp: 4, floatSpeed: 0.45, neck: 0,
    },
  },
  love: {
    label: 'Love',
    description: 'Heart eyes, hugs its closed book tight and sways; hearts of every size float up.',
    blink: { every: 5, duration: 0.18 },
    values: {
      hearts: 1, heartEyes: 1, blush: 1, catMouth: 1, mouth: 1, nose: 0,
      bookOp: 0, hug: 1, sway: 1,
      pawLX: 150, pawLY: -10, pawRX: -120, pawRY: -40, pawRRot: 10,
      headRot: -6, headY: -4, headBob: 3, earL: -6, earR: 6,
      floatAmp: 6, floatSpeed: 1.1, sparkle: 0.4,
    },
  },
  error: {
    label: 'Error',
    description: 'Scared, shaking, shows you its book: ERROR scrawled in red over messy crossed-out notes.',
    blink: { every: 8, duration: 0.1 },
    values: {
      errBook: 1, bookY: 56, bookRot: -3, pawLY: -6, pawRY: -6,
      eyeWide: 1, eyeScale: 1.15, pupils: 1, eyeY: -4,
      mouth: 0, wavy: 1, nose: 0,
      sweat: 1, sweat2: 1, shiver: 1, shake: 0.5,
      earL: 24, earR: -24, glassesRot: 9, glassesY: 12, whisker: 0,
      headY: 16, headRot: -3, headBob: 1, floatAmp: 2, floatSpeed: 1.8,
    },
  },
};
