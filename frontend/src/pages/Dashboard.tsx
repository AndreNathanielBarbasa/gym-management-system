
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  CreditCard,
  ClipboardList,
  TrendingUp,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react'

import {
  getDashboardSummary,
  type DashboardSummary,
} from '../services/dashboardService'

function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getDashboardSummary()
      setSummary(data)
    } catch (err) {
      console.error('Dashboard API error:', err)
      setError(
        'Unable to load dashboard data. Please check your backend connection.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  const summaryCards = [
    {
      title: 'Total Members',
      value: summary?.totalMembers ?? 0,
      description: `${summary?.activeMembers ?? 0} active members`,
      icon: Users,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Membership Plans',
      value: summary?.totalMembershipPlans ?? 0,
      description: `${summary?.activeMembershipPlans ?? 0} active plans`,
      icon: CreditCard,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Active Subscriptions',
      value: summary?.activeSubscriptions ?? 0,
      description: 'Currently active',
      icon: ClipboardList,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Upcoming Subscriptions',
      value: summary?.upcomingSubscriptions ?? 0,
      description: 'Scheduled subscriptions',
      icon: TrendingUp,
      color: 'bg-orange-100 text-orange-600',
    },
  ]

  const subscriptionStatuses = [
    {
      title: 'Active',
      value: summary?.activeSubscriptions ?? 0,
      icon: CheckCircle2,
      color: 'text-green-600 bg-green-100',
    },
    {
      title: 'Upcoming',
      value: summary?.upcomingSubscriptions ?? 0,
      icon: Clock,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      title: 'Expired',
      value: summary?.expiredSubscriptions ?? 0,
      icon: AlertCircle,
      color: 'text-gray-600 bg-gray-100',
    },
    {
      title: 'Cancelled',
      value: summary?.cancelledSubscriptions ?? 0,
      icon: XCircle,
      color: 'text-red-600 bg-red-100',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your gym's membership activity and performance.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="text-left text-sm font-semibold text-red-700 underline disabled:opacity-50 sm:text-right"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <div className={`rounded-lg p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-800">
                {loading ? '...' : card.value}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {card.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* Subscription Status Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-slate-800">
            Subscription Overview
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Current distribution of membership subscriptions.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {subscriptionStatuses.map((status) => {
            const Icon = status.icon

            return (
              <div
                key={status.title}
                className="flex items-center gap-3 rounded-lg bg-slate-50 p-4"
              >
                <div className={`rounded-lg p-2 ${status.color}`}>
                  <Icon size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    {status.title}
                  </p>

                  <p className="mt-1 text-xl font-bold text-slate-800">
                    {loading ? '...' : status.value}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Welcome Panel */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <Users size={22} />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Welcome to GymManager
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Manage your gym operations from one place. Register
              members, organize membership plans, and monitor
              subscriptions through the navigation menu.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
