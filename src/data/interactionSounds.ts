/** Public motion.js click delegation and explicit Human/gallery/theme sound bindings. */
export const interactionSounds = [
  { selector: '.theme-control', event: 'toggle' },
  { selector: '.human-gallery-toggle,.human-gallery-collapse,.qa-entry-trigger,.summary-trigger,.long-version-trigger', event: 'open-close' },
  { selector: '.human-print,.human-gallery-tile,.pile-photo', event: 'open' },
  { selector: '.human-viewer-prev,.human-viewer-controls button', event: 'flick' },
  { selector: '.human-viewer-close,[aria-label="Close image viewer"],[aria-label="Close photograph"]', event: 'close' },
  { selector: '.copy-email-button,.copy-email,.copy-btn,.photo-viewer-actions a[download]', event: 'success' },
  { selector: '.interactive-painting canvas,.goldfish-canvas', event: 'reload' },
  { selector: 'a,button,[role="button"]', event: 'tick' },
] as const

export const interactionSoundEvidence = 'Reference sound.js + motion.js + Human inline gallery script, inspected 2026-12-10'
