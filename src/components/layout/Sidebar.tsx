import {
  ChevronDown,
  Layers3,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react'
import {
  PrimaryNavigation,
  type SectionId,
} from '../navigation/PrimaryNavigation'

type SidebarProps = {
  activeSection: SectionId
  isOpen: boolean
  onNavigate: (section: SectionId) => void
  onClose: () => void
}

export function Sidebar({
  activeSection,
  isOpen,
  onNavigate,
  onClose,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">
          <Layers3 size={21} strokeWidth={1.8} />
        </div>
        <div className="brand-name">
          reality<span>bridge</span>
          <small>CHARACTER STUDIO</small>
        </div>
        <button
          className="mobile-close icon-button"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={19} />
        </button>
      </div>

      <div className="workspace-switcher">
        <div className="workspace-icon">R</div>
        <div className="workspace-label">
          <strong>My creative space</strong>
          <span>Personal workspace</span>
        </div>
        <ChevronDown size={15} className="muted-icon" />
      </div>

      <div className="nav-label">WORKSPACE</div>
      <PrimaryNavigation
        activeSection={activeSection}
        onNavigate={onNavigate}
      />

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon">
            <Sparkles size={16} />
          </div>
          <strong>Ideas become worlds.</strong>
          <p>Start with a character. See where their story takes you.</p>
        </div>
        <button
          className="nav-item settings-button"
          onClick={() => onNavigate('overview')}
        >
          <Settings2 size={18} strokeWidth={1.8} />
          <span>Studio settings</span>
        </button>
        <div className="profile-row">
          <div className="profile-avatar">Y</div>
          <div className="profile-label">
            <strong>Your studio</strong>
            <span>Personal edition</span>
          </div>
          <span className="online-dot" />
        </div>
      </div>
    </aside>
  )
}
