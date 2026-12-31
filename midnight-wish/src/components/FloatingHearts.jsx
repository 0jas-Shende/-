import { Heart } from 'lucide-react'

export default function FloatingHearts({ count = 10 }) {
  return (
    <div className="hearts" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <Heart
          key={i}
          size={10 + ((i * 7) % 18)}
          style={{
            left: `${(i * 37 + 7) % 94}%`,
            animationDuration: `${9 + ((i * 5) % 8)}s`,
            animationDelay: `${-((i * 13) % 11)}s`,
          }}
        />
      ))}
    </div>
  )
}
