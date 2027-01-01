import { useState } from 'react'
import { AdventuresPage } from './pages/AdventuresPage'
import { CharactersPage } from './pages/CharactersPage'
import { OverviewPage } from './pages/OverviewPage'
import { SessionsPage } from './pages/SessionsPage'
import { AppShell } from './components/layout/AppShell'
import type { SectionId } from './components/navigation/PrimaryNavigation'

const pageCopy = {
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
} satisfies Record<SectionId, { eyebrow: string; title: string; description: string }>

export default function App() {
  const [section, setSection] = useState<SectionId>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigate = (next: SectionId) => {
    setSection(next)
    setMobileMenuOpen(false)
  }

  return (
    <AppShell
      activeSection={section}
      mobileMenuOpen={mobileMenuOpen}
      page={pageCopy[section]}
      onNavigate={navigate}
      onOpenMobileMenu={() => setMobileMenuOpen(true)}
      onCloseMobileMenu={() => setMobileMenuOpen(false)}
    >
      {section === 'overview' && <OverviewPage onNavigate={navigate} />}
      {section === 'characters' && <CharactersPage onNavigate={navigate} />}
      {section === 'adventures' && <AdventuresPage onNavigate={navigate} />}
      {section === 'sessions' && <SessionsPage onNavigate={navigate} />}
    </AppShell>
  )
}
