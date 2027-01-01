import type { ReactNode } from 'react'
import { Menu, Plus } from 'lucide-react'
import { Sidebar } from './Sidebar'
import {
  type SectionId,
} from '../navigation/PrimaryNavigation'

const sectionLabels: Record<SectionId, string> = {
  overview: 'Overview',
  characters: 'Characters',
  adventures: 'Adventures',
  sessions: 'RP Sessions',
}

type AppShellProps = {
  activeSection: SectionId
  mobileMenuOpen: boolean
  page: { eyebrow: string; title: string; description: string }
  onNavigate: (section: SectionId) => void
  onOpenMobileMenu: () => void
  onCloseMobileMenu: () => void
  children: ReactNode
}

export function AppShell({
  activeSection,
  mobileMenuOpen,
  page,
  onNavigate,
  onOpenMobileMenu,
  onCloseMobileMenu,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        isOpen={mobileMenuOpen}
        onNavigate={onNavigate}
        onClose={onCloseMobileMenu}
      />

      {mobileMenuOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation overlay"
          onClick={onCloseMobileMenu}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>{sectionLabels[activeSection]}</strong>
          </div>
          <div className="topbar-right">
            <span className="save-status"><span /> All changes saved</span>
            <button className="top-avatar" aria-label="Account">Y</button>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">{page.eyebrow}</div>
              <h1>{page.title}</h1>
              <p className="page-description">{page.description}</p>
            </div>
            <button
              className="primary-button"
              onClick={() => onNavigate('characters')}
            >
              <Plus size={17} /> Create a character
            </button>
          </section>

          {children}

          <footer className="page-footer">
            <span>REALITY BRIDGE <i>·</i> CHARACTER STUDIO</span>
            <span>Make a character. Find a story.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
