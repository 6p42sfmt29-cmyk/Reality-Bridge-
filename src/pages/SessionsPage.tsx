import { ArrowUpRight, BookOpen } from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type SessionsPageProps = {
  onNavigate: (section: SectionId) => void
}

export function SessionsPage({ onNavigate }: SessionsPageProps) {
  return (
    <section className="empty-workspace">
      <div className="empty-illustration">
        <BookOpen size={34} />
        <span className="empty-spark spark-a">✦</span>
        <span className="empty-spark spark-b">✧</span>
      </div>
      <div className="eyebrow">A BLANK CANVAS</div>
      <h2>Your next story is waiting.</h2>
      <p>
        Sessions will bring your characters and adventures together, with
        continuity designed into the experience.
      </p>
      <button
        className="secondary-button"
        onClick={() => onNavigate('characters')}
      >
        Explore characters <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
