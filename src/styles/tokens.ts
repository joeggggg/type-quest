export const tokens = {
  color: {
    // Core brand & accent palettes (HSL-mapped for high contrast dark/light support)
    brand:   '#FF6B4A',   // warm coral — primary CTA
    sunshine:'#FFD23F',   // stars/coins
    grass:   '#3DDC84',   // success
    sky:     '#4AC3FF',   // info/ocean
    grape:   '#8B5CF6',   // magic/castle
    bubble:  '#FF8FB1',   // playful accent
    ink:     '#1F2440',   // primary text (high contrast light)
    cloud:   '#FFFFFF',   // card background light
    mist:    '#F4F6FF',   // app background light
  },
  world: {
    space:  { primary: '#6C5CE7', accent: '#A29BFE', bg: '#1B1340' },
    jungle: { primary: '#2ECC71', accent: '#F1C40F', bg: '#0E3B2E' },
    ocean:  { primary: '#0EA5E9', accent: '#67E8F9', bg: '#06314A' },
    castle: { primary: '#8B5CF6', accent: '#F0ABFC', bg: '#2A1B47' },
    dino:   { primary: '#F97316', accent: '#FACC15', bg: '#3B1A0E' },
  },
  radius: {
    sm: '12px',
    md: '20px',
    lg: '28px',
    pill: '999px',
  },
  font: {
    display: '"Baloo 2", system-ui',
    body: '"Nunito", system-ui',
  },
  fontSize: {
    body: '18px',
    lg: '22px',
    prompt: '32px',
    hero: '48px',
  },
  shadow: {
    card: '0 8px 24px rgba(31,36,64,.12)',
    pop: '0 12px 32px rgba(255,107,74,.35)',
  },
  motion: {
    quick: '150ms',
    base: '250ms',
    celebrate: '600ms',
  },
} as const;
