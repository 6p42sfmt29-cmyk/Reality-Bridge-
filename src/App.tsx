import { useCallback, useState } from 'react'
import { AdventuresPage } from './pages/AdventuresPage'
import { CharactersPage } from './pages/CharactersPage'
import { OverviewPage } from './pages/OverviewPage'
import { SessionsPage } from './pages/SessionsPage'
import { WorldPage } from './pages/WorldPage'
import { PlatformAreaPage } from './pages/PlatformAreaPage'
import { AppShell } from './components/layout/AppShell'
import type { SectionId } from './components/navigation/PrimaryNavigation'

type PageHeader = {
  eyebrow: string
  title: string
  description: string
}

const pageCopy: Record<SectionId, PageHeader> = {
  dashboard: {
    eyebrow: 'YOUR CREATIVE SPACE',
    title: 'Create freely. Play your way.',
    description: 'Explore the creative pillars as the Silverline workspace takes shape.',
  },
  characters: {
    eyebrow: 'CHARACTER STUDIO',
    title: 'Every story starts somewhere.',
    description: 'A foundation for character identity, personality, history, and relationships.',
  },
  worlds: {
    eyebrow: 'WORLD STUDIO',
    title: 'Build a world worth returning to.',
    description: 'A foundation for places, people, histories, and the rules of a world.',
  },
  adventures: {
    eyebrow: 'ADVENTURE STUDIO',
    title: 'Give your world somewhere to go.',
    description: 'A foundation for scenarios, quests, encounters, and narrative experiences.',
  },
  rp: {
    eyebrow: 'RP SPACE',
    title: 'Step into the story.',
    description: 'A future space for bringing characters, worlds, and adventures together.',
  },
  library: {
    eyebrow: 'CONTENT LIBRARY',
    title: 'A growing collection of ideas.',
    description: 'Find reusable content and play-ready experiences as the library develops.',
  },
  community: {
    eyebrow: 'COMMUNITY',
    title: 'Create better things together.',
    description: 'Discover creators, groups, and collaborative projects as the community grows.',
  },
}

export default function App() {
  const [section, setSection] = useState<SectionId>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigate = useCallback((next: SectionId) => {
    setSection(next)
    setMobileMenuOpen(false)
  }, [])
  const openMobileMenu = useCallback(() => setMobileMenuOpen(true), [])
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), [])

  return (
    <AppShell
      activeSection={section}
      mobileMenuOpen={mobileMenuOpen}
      page={pageCopy[section]}
      onNavigate={navigate}
      onOpenMobileMenu={openMobileMenu}
      onCloseMobileMenu={closeMobileMenu}
    >
      {section === 'dashboard' && <OverviewPage onNavigate={navigate} />}
      {section === 'characters' && <CharactersPage onNavigate={navigate} />}
      {section === 'worlds' && <WorldPage onNavigate={navigate} />}
      {section === 'adventures' && <AdventuresPage onNavigate={navigate} />}
      {section === 'rp' && <SessionsPage onNavigate={navigate} />}
      {section === 'library' && <PlatformAreaPage area="library" onNavigate={navigate} />}
      {section === 'community' && <PlatformAreaPage area="community" onNavigate={navigate} />}
    </AppShell>
  )
}
