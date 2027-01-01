import { ArrowUpRight, Users } from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type CharactersPageProps = {
  onNavigate: (section: SectionId) => void
}

export function CharactersPage({ onNavigate }: CharactersPageProps) {
  return (
    <section className="empty-workspace">
      <div className="empty-illustration">
        <Users size={34} />
        <span className="empty-spark spark-a">✦</span>
        <span className="empty-spark spark-b">✧</span>
      </div>
      <div className="eyebrow">A BLANK CANVAS</div>
      <h2>Your character library is waiting.</h2>
      <p>
        This is where your creations will live. The character builder is coming
        together here, one thoughtful piece at a time.
      </p>
      <button
        className="secondary-button"
        onClick={() => onNavigate('overview')}
      >
        Back to overview <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
