import { useEffect, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { type SectionId } from '../navigation/PrimaryNavigation'

const sectionLabels: Record<SectionId, string> = {
  dashboard: 'Dashboard',
  characters: 'Character Studio',
  worlds: 'World Studio',
  adventures: 'Adventure Studio',
  rp: 'RP Space',
  library: 'Content Library',
  community: 'Community',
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
  useEffect(() => {
    if (!mobileMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobileMenu()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen, onCloseMobileMenu])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <Sidebar
        activeSection={activeSection}
        isOpen={mobileMenuOpen}
        onNavigate={onNavigate}
        onClose={onCloseMobileMenu}
      />

      {mobileMenuOpen && (
        <button
          className="mobile-scrim"
          type="button"
          aria-label="Close navigation overlay"
          onClick={onCloseMobileMenu}
        />
      )}

      <main className="main-area" id="main-content" tabIndex={-1}>
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation"
            aria-controls="primary-sidebar"
            aria-expanded={mobileMenuOpen}
          >
            <Menu size={20} />
          </button>

          <div className="breadcrumb" aria-label="Current workspace">
            <span>Silverline Worlds</span>
            <span className="crumb-slash" aria-hidden="true">/</span>
            <strong>{sectionLabels[activeSection]}</strong>
          </div>

          <div className="shell-status">
            <span className="status-dot" aria-hidden="true" />
            FOUNDATION BUILD
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">{page.eyebrow}</div>
              <h1>{page.title}</h1>
              <p className="page-description">{page.description}</p>
            </div>
          </section>

          {children}

          <footer className="page-footer">
            <span>SILVERLINE WORLDS <i>·</i> CREATIVE WORKSPACE</span>
            <span>Play is the destination. Creation is the opportunity.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}
