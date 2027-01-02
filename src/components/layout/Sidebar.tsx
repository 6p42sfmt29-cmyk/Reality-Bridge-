import { Layers3, Sparkles, X } from 'lucide-react'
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
    <aside
      id="primary-sidebar"
      className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}
      aria-label="Silverline Worlds navigation"
    >
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <Layers3 size={21} strokeWidth={1.8} />
        </div>
        <div className="brand-name">
          silverline<span> worlds</span>
          <small>CREATIVE WORKSPACE</small>
        </div>
        <button
          className="mobile-close icon-button"
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={19} />
        </button>
      </div>

      <div className="workspace-identity">
        <div className="workspace-icon" aria-hidden="true">S</div>
        <div className="workspace-label">
          <strong>Personal workspace</strong>
          <span>Local preview</span>
        </div>
      </div>

      <PrimaryNavigation
        activeSection={activeSection}
        onNavigate={onNavigate}
      />

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon">
            <Sparkles size={16} />
          </div>
          <strong>Play is the destination.</strong>
          <p>Creation is the opportunity. Build what you want to experience.</p>
        </div>
      </div>
    </aside>
  )
}
