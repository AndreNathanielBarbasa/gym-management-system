
import { Bell, UserCircle } from 'lucide-react'

type HeaderProps = {
  pageTitle: string
}

function Header({ pageTitle }: HeaderProps) {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 lg:px-8">
      {/* Page title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-800">
          {pageTitle}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Welcome to your gym management system
        </p>
      </div>

      {/* Administrator profile */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={21} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-4 sm:pl-5">
          <UserCircle size={36} className="shrink-0 text-slate-500" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Administrator
            </p>

            <p className="text-xs text-slate-500">
              Gym Manager
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
