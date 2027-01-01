import { ArrowUpRight, Compass } from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type AdventuresPageProps = {
  onNavigate: (section: SectionId) => void
}

export function AdventuresPage({ onNavigate }: AdventuresPageProps) {
  return (
    <section className="empty-workspace">
      <div className="empty-illustration">
        <Compass size={34} />
        <span className="empty-spark spark-a">✦</span>
        <span className="empty-spark spark-b">✧</span>
      </div>
      <div className="eyebrow">A BLANK CANVAS</div>
      <h2>Your next world starts here.</h2>
      <p>
        Adventure and world creation are not available yet. This area will
        provide a home for those experiences when they are implemented.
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
