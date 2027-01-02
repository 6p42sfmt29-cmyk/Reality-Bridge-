import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  Compass,
  Globe2,
  LayoutDashboard,
  Library,
  MessagesSquare,
  Users,
} from 'lucide-react'

export type SectionId =
  | 'dashboard'
  | 'characters'
  | 'worlds'
  | 'adventures'
  | 'rp'
  | 'library'
  | 'community'

type NavigationItem = {
  id: SectionId
  label: string
  icon: LucideIcon
}

type NavigationGroup = {
  label: string
  items: NavigationItem[]
}

const navigationGroups: NavigationGroup[] = [
  {
    label: 'START',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'CREATE',
    items: [
      { id: 'characters', label: 'Character Studio', icon: Users },
      { id: 'worlds', label: 'World Studio', icon: Globe2 },
      { id: 'adventures', label: 'Adventure Studio', icon: Compass },
    ],
  },
  {
    label: 'PLAY',
    items: [{ id: 'rp', label: 'RP Space', icon: BookOpen }],
  },
  {
    label: 'DISCOVER',
    items: [
      { id: 'library', label: 'Content Library', icon: Library },
      { id: 'community', label: 'Community', icon: MessagesSquare },
    ],
  },
]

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
      {navigationGroups.map((group) => (
        <div className="nav-group" key={group.label}>
          <div className="nav-group-label">{group.label}</div>
          {group.items.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
