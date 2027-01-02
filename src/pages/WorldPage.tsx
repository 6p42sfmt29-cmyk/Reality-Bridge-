import { ArrowUpRight, Globe2 } from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type WorldPageProps = {
  onNavigate: (section: SectionId) => void
}

export function WorldPage({ onNavigate }: WorldPageProps) {
  return (
    <section className="empty-workspace">
      <div className="empty-illustration">
        <Globe2 size={34} />
        <span className="empty-spark spark-a">✦</span>
        <span className="empty-spark spark-b">✧</span>
      </div>
      <div className="eyebrow">WORLD STUDIO FOUNDATION</div>
      <h2>Your next world starts here.</h2>
      <p>
        The workspace entry is in place. World creation will grow here to cover
        settings, geography, cultures, history, lore, and world rules.
      </p>
      <button
        className="secondary-button"
        type="button"
        onClick={() => onNavigate('adventures')}
      >
        Explore Adventure Studio <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
