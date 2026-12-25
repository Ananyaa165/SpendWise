import { Sparkles } from 'lucide-react'

function PlaceholderPanel({ title, children }) {
  return (
    <section className="placeholder-card" aria-label={title}>
      <span className="placeholder-eyebrow">
        <Sparkles size={15} aria-hidden="true" />
        Foundation is ready
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  )
}

export default PlaceholderPanel
