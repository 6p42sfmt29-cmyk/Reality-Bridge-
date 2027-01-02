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
      <div className="eyebrow">CHARACTER STUDIO FOUNDATION</div>
      <h2>Your character workspace is ready to take shape.</h2>
      <p>
        The Studio will bring together character identity, personality,
        background, relationships, development, and portable character content.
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
