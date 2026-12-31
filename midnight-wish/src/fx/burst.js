// Tiny event bus so any component can ask the full-screen canvas for hearts or confetti.
const listeners = new Set()
export const onBurst = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const burst = (x, y, count = 60, kind = 'hearts') =>
  listeners.forEach((fn) => fn({ x, y, count, kind }))
