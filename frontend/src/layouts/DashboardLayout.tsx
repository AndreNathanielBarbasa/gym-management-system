
import { useState } from 'react'
import { Menu } from 'lucide-react'

import Sidebar from '../components/Sidebar'
import Header from '../components/Header'

import Dashboard from '../pages/Dashboard'
import Members from '../pages/Members'
import MembershipPlans from '../pages/MembershipPlans'
import Subscriptions from '../pages/Subscriptions'

function DashboardLayout() {
  const [activePage, setActivePage] = useState('dashboard')
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const pageTitles: Record<string, string> = {
    dashboard: 'Dashboard',
    members: 'Members',
    plans: 'Membership Plans',
    subscriptions: 'Subscriptions',
    settings: 'Settings',
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />

      case 'members':
        return <Members />

      case 'plans':
        return <MembershipPlans />

      case 'subscriptions':
        return <Subscriptions />

      case 'settings':
        return (
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-bold text-gray-800">
              Settings
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Settings page coming soon.
            </p>
          </div>
        )

      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isMobileOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
      />

      <div className="min-w-0 flex-1">
        {/* Mobile Header */}
        <div className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 md:hidden">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100"
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>

          <div>
            <h1 className="text-base font-bold text-gray-800">
              GymManager
            </h1>
            <p className="text-xs text-gray-500">
              {pageTitles[activePage] || 'Dashboard'}
            </p>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden md:block">
          <Header pageTitle={pageTitles[activePage] || 'Dashboard'} />
        </div>

        <main className="p-4 sm:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
