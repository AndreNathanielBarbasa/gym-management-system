
import {
  LayoutDashboard,
  Users,
  CreditCard,
  ClipboardList,
  Settings,
  Dumbbell,
  X,
} from 'lucide-react'

type SidebarProps = {
  activePage: string
  onNavigate: (page: string) => void
  isMobileOpen: boolean
  onClose: () => void
}

function Sidebar({
  activePage,
  onNavigate,
  isMobileOpen,
  onClose,
}: SidebarProps) {
  const navigationItems = [
    {
      name: 'Dashboard',
      id: 'dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Members',
      id: 'members',
      icon: Users,
    },
    {
      name: 'Membership Plans',
      id: 'plans',
      icon: CreditCard,
    },
    {
      name: 'Subscriptions',
      id: 'subscriptions',
      icon: ClipboardList,
    },
  ]

  const handleNavigate = (page: string) => {
    onNavigate(page)
    onClose()
  }

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col
          bg-slate-900 text-white transition-transform duration-300
          md:sticky md:top-0 md:z-auto md:min-h-screen md:translate-x-0
          ${
            isMobileOpen
              ? 'translate-x-0'
              : '-translate-x-full'
          }
        `}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-700 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600 p-2">
              <Dumbbell size={24} />
            </div>

            <div>
              <h1 className="text-lg font-bold">GymManager</h1>
              <p className="text-xs text-slate-400">
                Management System
              </p>
            </div>
          </div>

          {/* Close button - mobile only */}
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id

            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>

        {/* Settings */}
        <div className="shrink-0 border-t border-slate-700 p-4">
          <button
            onClick={() => handleNavigate('settings')}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
              activePage === 'settings'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings size={20} />
            <span>Settings</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
