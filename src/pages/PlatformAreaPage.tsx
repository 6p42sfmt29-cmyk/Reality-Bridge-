import { ArrowUpRight, Library, MessagesSquare } from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type PlatformAreaPageProps = {
  area: 'library' | 'community'
  onNavigate: (section: SectionId) => void
}

export function PlatformAreaPage({ area, onNavigate }: PlatformAreaPageProps) {
  const isLibrary = area === 'library'
  const Icon = isLibrary ? Library : MessagesSquare

  return (
    <section className="empty-workspace">
      <div className="empty-illustration">
        <Icon size={34} />
        <span className="empty-spark spark-a">✦</span>
        <span className="empty-spark spark-b">✧</span>
      </div>
      <div className="eyebrow">PLATFORM AREA · PLANNED</div>
      <h2>{isLibrary ? 'A home for reusable content.' : 'A place to create together.'}</h2>
      <p>
        {isLibrary
          ? 'The Content Library will organize portable characters, worlds, adventures, and play-ready packages.'
          : 'Community will bring discussions, groups, collaborative projects, and creator contributions into Silverline Worlds.'}
      </p>
      <div className="coming-soon-label">NOT IMPLEMENTED YET</div>
      <button
        className="secondary-button"
        type="button"
        onClick={() => onNavigate('dashboard')}
      >
        Return to Dashboard <ArrowUpRight size={15} />
      </button>
    </section>
  )
}
