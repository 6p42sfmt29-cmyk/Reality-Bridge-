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
        Roleplay sessions are not available yet. This area will bring characters
        and adventures together when that workflow is implemented.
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
