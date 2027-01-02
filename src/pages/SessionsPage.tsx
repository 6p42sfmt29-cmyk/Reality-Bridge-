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
      <div className="eyebrow">RP SPACE FOUNDATION</div>
      <h2>Step into the story.</h2>
      <p>
        RP Space will assemble selected characters, world context, adventures,
        and runtime rules while preserving player agency and continuity.
      </p>
      <button
        className="secondary-button"
        type="button"
        onClick={() => onNavigate('characters')}
      >
        Explore Character Studio <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
