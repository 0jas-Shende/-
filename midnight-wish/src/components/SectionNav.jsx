import { useEffect, useState } from 'react'

const SECTIONS = [
  ['letter', 'Letter'],
  ['memories', 'Memories'],
  ['celebration', 'New Year'],
  ['wish', 'My wish'],
]

export default function SectionNav() {
  const [active, setActive] = useState('letter')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    SECTIONS.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <nav className="dots-nav" aria-label="Sections">
      {SECTIONS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          data-label={label}
          aria-label={label}
          aria-current={active === id}
          onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
        />
      ))}
    </nav>
  )
}
