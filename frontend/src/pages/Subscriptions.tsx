
import { useEffect, useState } from 'react'
import {
  RefreshCw,
  CalendarDays,
  Plus,
  X,
  Pencil,
  Trash2,
  AlertTriangle,
  Users,
  CreditCard,
} from 'lucide-react'

import {
  getMemberSubscriptions,
  createMemberSubscription,
  updateMemberSubscription,
  deleteMemberSubscription,
  type MemberSubscription,
} from '../services/memberSubscriptionService'

import {
  getMembers,
  type Member,
} from '../services/memberService'

import {
  getMembershipPlans,
  type MembershipPlan,
} from '../services/membershipPlanService'

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState<MemberSubscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Create and edit form
  const [showForm, setShowForm] = useState(false)
  const [editingSubscription, setEditingSubscription] =
    useState<MemberSubscription | null>(null)

  const [members, setMembers] = useState<Member[]>([])
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Delete confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedSubscription, setSelectedSubscription] =
    useState<MemberSubscription | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [deleteError, setDeleteError] = useState('')

  // Get today's date in YYYY-MM-DD format
  const getToday = () => {
    const today = new Date()

    return (
      today.getFullYear() +
      '-' +
      String(today.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(today.getDate()).padStart(2, '0')
    )
  }

  const [formData, setFormData] = useState({
    memberId: '',
    membershipPlanId: '',
    startDate: getToday(),
  })

  // Fetch subscriptions
  const fetchSubscriptions = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMemberSubscriptions()
      setSubscriptions(data)
    } catch (err: any) {
      console.error('Failed to fetch subscriptions:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load subscriptions. Please check your backend connection.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  // Open form for creating or editing
  const openForm = async (subscription?: MemberSubscription) => {
    setEditingSubscription(subscription || null)
    setShowForm(true)
    setFormError('')

    if (subscription) {
      setFormData({
        memberId: String(subscription.memberId),
        membershipPlanId: String(subscription.membershipPlanId),
        startDate: subscription.startDate.slice(0, 10),
      })
    } else {
      setFormData({
        memberId: '',
        membershipPlanId: '',
        startDate: getToday(),
      })
    }

    setLoadingOptions(true)

    try {
      const [memberData, planData] = await Promise.all([
        getMembers(),
        getMembershipPlans(),
      ])

      setMembers(
        memberData.filter(
          (member) =>
            member.isActive || member.id === subscription?.memberId
        )
      )

      setPlans(
        planData.filter(
          (plan) =>
            plan.isActive || plan.id === subscription?.membershipPlanId
        )
      )
    } catch (err: any) {
      console.error('Failed to load form options:', err)

      setFormError(
        err.response?.data?.message ||
        'Unable to load members and membership plans.'
      )
    } finally {
      setLoadingOptions(false)
    }
  }

  // Close form
  const closeForm = () => {
    if (saving) return

    setShowForm(false)
    setEditingSubscription(null)
    setFormError('')

    setFormData({
      memberId: '',
      membershipPlanId: '',
      startDate: getToday(),
    })
  }

  // Create or update subscription
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (
      !formData.memberId ||
      !formData.membershipPlanId ||
      !formData.startDate
    ) {
      setFormError('Please complete all required fields.')
      return
    }

    try {
      setSaving(true)
      setFormError('')

      const request = {
        memberId: Number(formData.memberId),
        membershipPlanId: Number(formData.membershipPlanId),
        startDate: `${formData.startDate}T00:00:00Z`,
      }

      if (editingSubscription) {
        await updateMemberSubscription(editingSubscription.id, request)
      } else {
        await createMemberSubscription(request)
      }

      setShowForm(false)
      setEditingSubscription(null)

      setFormData({
        memberId: '',
        membershipPlanId: '',
        startDate: getToday(),
      })

      await fetchSubscriptions()
    } catch (err: any) {
      console.error('Failed to save subscription:', err)

      setFormError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        `Unable to ${editingSubscription ? 'update' : 'create'} subscription. Please try again.`
      )
    } finally {
      setSaving(false)
    }
  }

  // Open Delete confirmation
  const openDeleteModal = (subscription: MemberSubscription) => {
    setSelectedSubscription(subscription)
    setDeleteError('')
    setShowDeleteModal(true)
  }

  // Close Delete confirmation
  const closeDeleteModal = () => {
    if (deletingId !== null) return

    setShowDeleteModal(false)
    setSelectedSubscription(null)
    setDeleteError('')
  }

  // Confirm and delete subscription
  const handleDeleteSubscription = async () => {
    if (!selectedSubscription) return

    try {
      setDeletingId(selectedSubscription.id)
      setDeleteError('')

      await deleteMemberSubscription(selectedSubscription.id)

      setShowDeleteModal(false)
      setSelectedSubscription(null)

      await fetchSubscriptions()
    } catch (err: any) {
      console.error('Failed to delete subscription:', err)

      setDeleteError(
        err.response?.data?.message ||
        err.response?.data?.title ||
        'Unable to delete subscription. Please try again.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  // Get subscription status label
  const getStatusLabel = (status: number) => {
    switch (status) {
      case 1:
        return 'Active'
      case 2:
        return 'Expired'
      case 3:
        return 'Cancelled'
      default:
        return 'Unknown'
    }
  }

  // Get subscription status styles
  const getStatusStyle = (status: number) => {
    switch (status) {
      case 1:
        return {
          badge: 'bg-green-50 text-green-700',
          dot: 'bg-green-500',
        }
      case 2:
        return {
          badge: 'bg-slate-100 text-slate-600',
          dot: 'bg-slate-400',
        }
      case 3:
        return {
          badge: 'bg-red-50 text-red-700',
          dot: 'bg-red-500',
        }
      default:
        return {
          badge: 'bg-yellow-50 text-yellow-700',
          dot: 'bg-yellow-500',
        }
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            Subscriptions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor gym membership subscriptions.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={fetchSubscriptions}
            disabled={loading || deletingId !== null}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => openForm()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus size={18} />
            Create Subscription
          </button>
        </div>
      </div>

      {/* Subscription Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Subscriptions
            </p>

            <p className="mt-2 text-3xl font-semibold text-slate-800">
              {subscriptions.length}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              All recorded membership subscriptions
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users size={23} />
          </div>
        </div>
      </div>

      {/* General Error Message */}
      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={fetchSubscriptions}
            className="mt-2 font-semibold text-red-700 underline transition hover:text-red-800"
          >
            Try again
          </button>
        </div>
      )}

      {/* Subscription Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">
            Subscription Records
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            View and manage member subscription details.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <RefreshCw size={22} className="animate-spin text-blue-600" />

            <p className="text-sm text-slate-500">
              Loading subscriptions...
            </p>
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <CalendarDays size={24} />
            </div>

            <p className="text-sm font-medium text-slate-700">
              No subscriptions found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Subscription records will appear here once created.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ID
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Member
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Membership Plan
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Start Date
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    End Date
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {subscriptions.map((subscription) => {
                  const statusStyle = getStatusStyle(subscription.status)

                  return (
                    <tr
                      key={subscription.id}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                          #{subscription.id}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600">
                            {subscription.memberName
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <span className="text-sm font-medium text-slate-800">
                            {subscription.memberName}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <CreditCard
                            size={16}
                            className="text-slate-400"
                          />
                          {subscription.membershipPlanName}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(subscription.startDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(subscription.endDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                          />
                          {getStatusLabel(subscription.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            title="Edit subscription"
                            aria-label={`Edit subscription ${subscription.id}`}
                            onClick={() => openForm(subscription)}
                            disabled={deletingId !== null}
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete subscription"
                            aria-label={`Delete subscription ${subscription.id}`}
                            onClick={() => openDeleteModal(subscription)}
                            disabled={deletingId !== null}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && subscriptions.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing {subscriptions.length} subscription records
            </p>
          </div>
        )}
      </div>

      {/* Create / Edit Subscription Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {editingSubscription
                    ? 'Edit Subscription'
                    : 'Create Subscription'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {editingSubscription
                    ? 'Update the member, plan, or start date.'
                    : 'Assign a membership plan to a member.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5 px-6 py-5">
                {formError && (
                  <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {formError}
                  </div>
                )}

                {loadingOptions ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                    <RefreshCw
                      size={22}
                      className="animate-spin text-blue-600"
                    />

                    <p className="text-sm text-slate-500">
                      Loading members and membership plans...
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Member Selection */}
                    <div>
                      <label
                        htmlFor="subscription-member"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Select Member
                      </label>

                      <select
                        id="subscription-member"
                        value={formData.memberId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            memberId: e.target.value,
                          })
                        }
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Choose a member</option>

                        {members.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.firstName} {member.lastName} — {member.email}
                          </option>
                        ))}
                      </select>

                      {members.length === 0 && (
                        <p className="mt-2 text-xs text-red-600">
                          No active members available. Register a member first.
                        </p>
                      )}
                    </div>

                    {/* Membership Plan Selection */}
                    <div>
                      <label
                        htmlFor="subscription-plan"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Select Membership Plan
                      </label>

                      <select
                        id="subscription-plan"
                        value={formData.membershipPlanId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            membershipPlanId: e.target.value,
                          })
                        }
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      >
                        <option value="">Choose a membership plan</option>

                        {plans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name} — {plan.durationInDays} days — ₱
                            {plan.price.toLocaleString('en-PH')}
                          </option>
                        ))}
                      </select>

                      {plans.length === 0 && (
                        <p className="mt-2 text-xs text-red-600">
                          No active membership plans available. Create a plan first.
                        </p>
                      )}
                    </div>

                    {/* Start Date */}
                    <div>
                      <label
                        htmlFor="subscription-start-date"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Start Date
                      </label>

                      <input
                        id="subscription-start-date"
                        type="date"
                        value={formData.startDate}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            startDate: e.target.value,
                          })
                        }
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-700">
                      The subscription expiration date will be calculated automatically based on the selected membership plan.
                    </div>
                  </>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    loadingOptions ||
                    members.length === 0 ||
                    plans.length === 0
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {saving
                    ? editingSubscription
                      ? 'Updating...'
                      : 'Creating...'
                    : editingSubscription
                      ? 'Save Changes'
                      : 'Create Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedSubscription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={24} />
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                Delete Subscription?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Are you sure you want to delete subscription{' '}
                <span className="font-semibold text-slate-800">
                  #{selectedSubscription.id}
                </span>{' '}
                for{' '}
                <span className="font-semibold text-slate-800">
                  {selectedSubscription.memberName}
                </span>
                ? This action cannot be undone.
              </p>

              {deleteError && (
                <div className="mt-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {deleteError}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deletingId !== null}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteSubscription}
                disabled={deletingId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId !== null && (
                  <RefreshCw size={16} className="animate-spin" />
                )}

                {deletingId !== null ? 'Deleting...' : 'Delete Subscription'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Subscriptions
