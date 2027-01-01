import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Feather,
  Users,
} from 'lucide-react'
import type { SectionId } from '../components/navigation/PrimaryNavigation'

type OverviewPageProps = {
  onNavigate: (section: SectionId) => void
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="kicker-line" /> A NEW STORY BEGINS
          </div>
          <h2>Who will you<br /><em>become?</em></h2>
          <p>
            Design a character from the ground up, then give them a world that
            remembers what happens.
          </p>
          <button
            className="hero-button"
            onClick={() => onNavigate('characters')}
          >
            Explore characters <ArrowUpRight size={16} />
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
            <span>01</span><i /> THE CHARACTER IS YOURS
          </div>
        </div>
        <div className="hero-grain" />
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR STUDIO</span>
          <h2>Make yourself at home.</h2>
        </div>
        <span className="section-note">A fresh beginning</span>
      </div>

      <div className="feature-grid">
        <button
          className="feature-card"
          onClick={() => onNavigate('characters')}
        >
          <div className="feature-top">
            <div className="feature-icon lavender"><Users size={19} /></div>
            <ArrowUpRight size={17} className="feature-arrow" />
          </div>
          <h3>Characters</h3>
          <p>Build personalities, appearances, and identities that feel alive.</p>
          <span className="feature-foot">
            Explore character creation <span>→</span>
          </span>
        </button>
        <button
          className="feature-card"
          onClick={() => onNavigate('adventures')}
        >
          <div className="feature-top">
            <div className="feature-icon blue"><Compass size={19} /></div>
            <ArrowUpRight size={17} className="feature-arrow" />
          </div>
          <h3>Adventures</h3>
          <p>Create settings, establish the atmosphere, and define the possibilities.</p>
          <span className="feature-foot">Shape a world <span>→</span></span>
        </button>
        <button
          className="feature-card"
          onClick={() => onNavigate('sessions')}
        >
          <div className="feature-top">
            <div className="feature-icon amber"><BookOpen size={19} /></div>
            <ArrowUpRight size={17} className="feature-arrow" />
          </div>
          <h3>RP Sessions</h3>
          <p>Bring characters and worlds together in stories that can continue.</p>
          <span className="feature-foot">Visit your stories <span>→</span></span>
        </button>
      </div>
    </>
  )
}
