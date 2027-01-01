import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Users,
} from 'lucide-react'

export type SectionId = 'overview' | 'characters' | 'adventures' | 'sessions'

const navigationItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'characters', label: 'Characters', icon: Users },
  { id: 'adventures', label: 'Adventures', icon: Compass },
  { id: 'sessions', label: 'RP Sessions', icon: BookOpen },
] as const

type PrimaryNavigationProps = {
  activeSection: SectionId
  onNavigate: (section: SectionId) => void
}

export function PrimaryNavigation({
  activeSection,
  onNavigate,
}: PrimaryNavigationProps) {
  return (
    <nav className="main-nav" aria-label="Main navigation">
      {navigationItems.map((item) => {
        const Icon = item.icon

        return (
          <button
            key={item.id}
            className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
            aria-current={activeSection === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{item.label}</span>
            {item.id === 'characters' && <span className="nav-count">0</span>}
          </button>
        )
      })}
    </nav>
  )
}
