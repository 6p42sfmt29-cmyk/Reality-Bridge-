import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Feather,
  Globe2,
  Users,
} from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type OverviewPageProps = {
  onNavigate: (section: SectionId) => void
}

const pillars: {
  id: SectionId
  title: string
  description: string
  action: string
  icon: typeof Users
  tone: string
}[] = [
  {
    id: 'characters',
    title: 'Character',
    description: 'Create the people, personalities, histories, and relationships at the heart of a story.',
    action: 'Open Character Studio',
    icon: Users,
    tone: 'lavender',
  },
  {
    id: 'worlds',
    title: 'World',
    description: 'Shape settings, cultures, places, lore, and the rules that make a world feel alive.',
    action: 'Open World Studio',
    icon: Globe2,
    tone: 'blue',
  },
  {
    id: 'adventures',
    title: 'Adventure',
    description: 'Build scenarios, quests, encounters, and narrative experiences to explore.',
    action: 'Open Adventure Studio',
    icon: Compass,
    tone: 'amber',
  },
  {
    id: 'rp',
    title: 'Play',
    description: 'Bring everything together, step into the experience, and carry its history forward.',
    action: 'Enter RP Space',
    icon: BookOpen,
    tone: 'rose',
  },
]

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="kicker-line" /> THE CREATIVE SPACE IS YOURS
          </div>
          <h2>Make something<br /><em>worth exploring.</em></h2>
          <p>
            Start with a character, a world, or an idea. Build the experience
            you want to play.
          </p>
          <button
            className="hero-button"
            type="button"
            onClick={() => onNavigate('characters')}
          >
            Explore Character Studio <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="glow-orb" />
          <div className="hero-symbol">
            <Feather size={74} strokeWidth={0.8} />
          </div>
          <div className="art-caption">
            <span>01</span><i /> IMAGINATION IN MOTION
          </div>
        </div>
        <div className="hero-grain" />
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">FOUR FOUNDATIONAL PILLARS</span>
          <h2>From creation to play.</h2>
        </div>
        <span className="section-note">One connected creative space</span>
      </div>

      <div className="feature-grid">
        {pillars.map((pillar) => {
          const Icon = pillar.icon
          return (
            <button
              className="feature-card"
              type="button"
              key={pillar.id}
              onClick={() => onNavigate(pillar.id)}
            >
              <div className="feature-top">
                <div className={`feature-icon ${pillar.tone}`}>
                  <Icon size={19} />
                </div>
                <ArrowUpRight size={17} className="feature-arrow" />
              </div>
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
              <span className="feature-foot">
                {pillar.action} <span aria-hidden="true">→</span>
              </span>
            </button>
          )
        })}
      </div>

      <section className="dashboard-note">
        <div>
          <span className="eyebrow">THE SILVERLINE APPROACH</span>
          <h2>Creation is the opportunity. Play is the destination.</h2>
          <p>
            Use the Studios to make your own content, or simply explore and
            play when you are ready. You do not need to build everything yourself.
          </p>
        </div>
      </section>
    </>
  )
}
