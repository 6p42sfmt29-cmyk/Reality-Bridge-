import { useState } from 'react'
import {
  ArrowUpRight, BookOpen, ChevronDown, Compass, Feather,
  LayoutDashboard, Plus, Settings2, Sparkles, Users,
  Layers3, Menu, X
} from 'lucide-react'

type Section = 'overview' | 'characters' | 'adventures' | 'sessions'

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'characters', label: 'Characters', icon: Users },
  { id: 'adventures', label: 'Adventures', icon: Compass },
  { id: 'sessions', label: 'RP Sessions', icon: BookOpen },
] as const

const sectionCopy: Record<Section, { eyebrow: string; title: string; description: string }> = {
  overview: {
    eyebrow: 'YOUR CREATIVE SPACE',
    title: 'A world of possibilities.',
    description: 'Create someone worth exploring. Build a world worth returning to.',
  },
  characters: {
    eyebrow: 'CHARACTER LIBRARY',
    title: 'Every story starts somewhere.',
    description: 'Create, shape, and revisit the characters you bring to life.',
  },
  adventures: {
    eyebrow: 'YOUR WORLDS',
    title: 'Build a place to get lost in.',
    description: 'Shape the setting, atmosphere, and rules behind each adventure.',
  },
  sessions: {
    eyebrow: 'CONTINUING STORIES',
    title: 'Pick up where you left off.',
    description: 'Your stories are designed to carry their history forward.',
  },
}

function App() {
  const [section, setSection] = useState<Section>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const copy = sectionCopy[section]

  const navigate = (next: Section) => {
    setSection(next)
    setMobileMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Layers3 size={21} strokeWidth={1.8} /></div>
          <div className="brand-name">reality<span>bridge</span><small>CHARACTER STUDIO</small></div>
          <button className="mobile-close icon-button" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation"><X size={19} /></button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-icon">R</div>
          <div className="workspace-label"><strong>My creative space</strong><span>Personal workspace</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(item => {
            const Icon = item.icon
            return (
              <button key={item.id} className={`nav-item ${section === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.id === 'characters' && <span className="nav-count">0</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Sparkles size={16} /></div>
            <strong>Ideas become worlds.</strong>
            <p>Start with a character. See where their story takes you.</p>
          </div>
          <button className="nav-item settings-button" onClick={() => navigate('overview')}>
            <Settings2 size={18} strokeWidth={1.8} /><span>Studio settings</span>
          </button>
          <div className="profile-row">
            <div className="profile-avatar">Y</div>
            <div className="profile-label"><strong>Your studio</strong><span>Personal edition</span></div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Close navigation overlay" onClick={() => setMobileMenuOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{navigation.find(n => n.id === section)?.label}</strong></div>
          <div className="topbar-right"><span className="save-status"><span /> All changes saved</span><button className="top-avatar" aria-label="Account">Y</button></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">{copy.eyebrow}</div>
              <h1>{copy.title}</h1>
              <p className="page-description">{copy.description}</p>
            </div>
            <button className="primary-button" onClick={() => navigate('characters')}><Plus size={17} /> Create a character</button>
          </section>

          {section === 'overview' ? (
            <>
              <section className="hero-panel">
                <div className="hero-copy">
                  <div className="hero-kicker"><span className="kicker-line" /> A NEW STORY BEGINS</div>
                  <h2>Who will you<br /><em>become?</em></h2>
                  <p>Design a character from the ground up, then give them a world that remembers what happens.</p>
                  <button className="hero-button" onClick={() => navigate('characters')}>Begin creating <ArrowUpRight size={16} /></button>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                  <div className="glow-orb" />
                  <div className="hero-symbol"><Feather size={74} strokeWidth={0.8} /></div>
                  <div className="art-caption"><span>01</span><i /> THE CHARACTER IS YOURS</div>
                </div>
                <div className="hero-grain" />
              </section>

              <div className="section-heading"><div><span className="eyebrow">YOUR STUDIO</span><h2>Make yourself at home.</h2></div><span className="section-note">A fresh beginning</span></div>
              <div className="feature-grid">
                <button className="feature-card" onClick={() => navigate('characters')}>
                  <div className="feature-top"><div className="feature-icon lavender"><Users size={19} /></div><ArrowUpRight size={17} className="feature-arrow" /></div>
                  <h3>Characters</h3><p>Build personalities, appearances, and identities that feel alive.</p>
                  <span className="feature-foot">Explore character creation <span>→</span></span>
                </button>
                <button className="feature-card" onClick={() => navigate('adventures')}>
                  <div className="feature-top"><div className="feature-icon blue"><Compass size={19} /></div><ArrowUpRight size={17} className="feature-arrow" /></div>
                  <h3>Adventures</h3><p>Create settings, establish the atmosphere, and define the possibilities.</p>
                  <span className="feature-foot">Shape a world <span>→</span></span>
                </button>
                <button className="feature-card" onClick={() => navigate('sessions')}>
                  <div className="feature-top"><div className="feature-icon amber"><BookOpen size={19} /></div><ArrowUpRight size={17} className="feature-arrow" /></div>
                  <h3>RP Sessions</h3><p>Bring characters and worlds together in stories that can continue.</p>
                  <span className="feature-foot">Visit your stories <span>→</span></span>
                </button>
              </div>
            </>
          ) : (
            <section className="empty-workspace">
              <div className="empty-illustration">
                {section === 'characters' ? <Users size={34} /> : section === 'adventures' ? <Compass size={34} /> : <BookOpen size={34} />}
                <span className="empty-spark spark-a">✦</span><span className="empty-spark spark-b">✧</span>
              </div>
              <div className="eyebrow">A BLANK CANVAS</div>
              <h2>{section === 'characters' ? 'Your character library is waiting.' : section === 'adventures' ? 'Your next world starts here.' : 'Your next story is waiting.'}</h2>
              <p>{section === 'characters' ? 'This is where your creations will live. The character builder is coming together here, one thoughtful piece at a time.' : section === 'adventures' ? 'Your settings and adventures will have a home here, ready to be connected to the characters you create.' : 'Sessions will bring your characters and adventures together, with continuity designed into the experience.'}</p>
              <button className="secondary-button" onClick={() => navigate(section === 'characters' ? 'overview' : 'characters')}>
                {section === 'characters' ? 'Back to overview' : 'Explore characters'} <ArrowUpRight size={15} />
              </button>
            </section>
          )}

          <footer className="page-footer"><span>REALITY BRIDGE <i>·</i> CHARACTER STUDIO</span><span>Make a character. Find a story.</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App