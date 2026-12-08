export function triggerHaptic(kind: 'tap' | 'poof' = 'tap') {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    if (window.localStorage.getItem('santhosha-haptics') === 'on') navigator.vibrate(kind === 'poof' ? [10, 24, 12] : 10)
  } catch { /* Haptics are optional; storage or device support may be unavailable. */ }
}
