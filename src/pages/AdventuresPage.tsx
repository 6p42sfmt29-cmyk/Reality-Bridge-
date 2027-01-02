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
      <div className="eyebrow">ADVENTURE STUDIO FOUNDATION</div>
      <h2>Give your world somewhere to go.</h2>
      <p>
        This workspace will focus on scenarios, quests, encounters, narrative
        structure, and assembling adventures from reusable content.
      </p>
      <button
        className="secondary-button"
        type="button"
        onClick={() => onNavigate('worlds')}
      >
        Explore World Studio <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
