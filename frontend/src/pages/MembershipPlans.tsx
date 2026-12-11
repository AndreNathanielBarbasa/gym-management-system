
import { useEffect, useState } from 'react'
import {
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
  AlertTriangle,
  CalendarDays,
  CreditCard,
  RefreshCw,
} from 'lucide-react'

import {
  getMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  deleteMembershipPlan,
  type MembershipPlan,
  type CreateMembershipPlanRequest,
} from '../services/membershipPlanService'

function MembershipPlans() {
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    durationInDays: 30,
    price: '',
  })

  // Fetch membership plans
  const fetchPlans = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMembershipPlans()
      setPlans(data)
    } catch (err) {
      console.error('Failed to fetch membership plans:', err)
      setError('Unable to load membership plans. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      durationInDays: 30,
      price: '',
    })
    setEditingPlanId(null)
    setFormError('')
  }

  // Open Add Plan modal
  const openAddForm = () => {
    resetForm()
    setShowForm(true)
  }

  // Open Edit Plan modal
  const openEditForm = (plan: MembershipPlan) => {
    setFormError('')
    setEditingPlanId(plan.id)

    setFormData({
      name: plan.name,
      description: plan.description,
      durationInDays: plan.durationInDays,
      price: String(plan.price),
    })

    setShowForm(true)
  }

  // Close Add/Edit modal
  const closeForm = () => {
    if (saving) return

    setShowForm(false)
    resetForm()
  }

  // Submit Add or Edit form
  const handleSubmitPlan = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    const numericPrice = Number(formData.price)

    if (
      !formData.price ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0.01
    ) {
      setFormError('Please enter a valid price greater than zero.')
      return
    }

    if (
      !Number.isInteger(formData.durationInDays) ||
      formData.durationInDays < 1 ||
      formData.durationInDays > 3650
    ) {
      setFormError('Duration must be between 1 and 3650 days.')
      return
    }

    if (!formData.name.trim()) {
      setFormError('Plan name is required.')
      return
    }

    try {
      setSaving(true)
      setFormError('')

      const planData: CreateMembershipPlanRequest = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        durationInDays: formData.durationInDays,
        price: numericPrice,
      }

      if (editingPlanId !== null) {
        await updateMembershipPlan(editingPlanId, planData)
      } else {
        await createMembershipPlan(planData)
      }

      setShowForm(false)
      resetForm()

      await fetchPlans()
    } catch (err: any) {
      console.error('Failed to save membership plan:', err)

      const message =
        err.response?.data?.message ||
        err.response?.data?.title ||
        'Failed to save membership plan. Please try again.'

      setFormError(message)
    } finally {
      setSaving(false)
    }
  }

  // Open Delete confirmation
  const openDeleteModal = (plan: MembershipPlan) => {
    setSelectedPlan(plan)
    setDeleteError('')
    setShowDeleteModal(true)
  }

  // Close Delete confirmation
  const closeDeleteModal = () => {
    if (deleting) return

    setShowDeleteModal(false)
    setSelectedPlan(null)
    setDeleteError('')
  }

  // Delete membership plan
  const handleDeletePlan = async () => {
    if (!selectedPlan) return

    try {
      setDeleting(true)
      setDeleteError('')

      await deleteMembershipPlan(selectedPlan.id)

      setShowDeleteModal(false)
      setSelectedPlan(null)

      await fetchPlans()
    } catch (err: any) {
      console.error('Failed to delete membership plan:', err)

      const status = err.response?.status

      if (status === 409) {
        setDeleteError(
          'This membership plan cannot be deleted because existing subscriptions are using it.'
        )
      } else if (status === 404) {
        setDeleteError(
          'This membership plan could not be found. It may have already been deleted.'
        )
      } else {
        setDeleteError(
          err.response?.data?.message ||
          err.response?.data?.title ||
          'Failed to delete membership plan. Please try again.'
        )
      }
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  // Search membership plans
  const filteredPlans = plans.filter((plan) => {
    const searchValue = search.toLowerCase()

    return (
      plan.name.toLowerCase().includes(searchValue) ||
      plan.description.toLowerCase().includes(searchValue)
    )
  })

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            Membership Plans
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage your gym membership packages and pricing.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <Plus size={18} />
          Add Plan
        </button>
      </div>

      {/* Search and Summary */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search membership plans..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CreditCard size={17} className="text-blue-600" />
          <span>
            {plans.length} {plans.length === 1 ? 'plan' : 'plans'} available
          </span>
        </div>
      </div>

      {/* Membership Plans Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">
            All Membership Plans
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            View and manage your available membership packages.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <RefreshCw size={22} className="animate-spin text-blue-600" />
            <p className="text-sm text-slate-500">
              Loading membership plans...
            </p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchPlans}
              className="mt-3 text-sm font-medium text-blue-600 transition hover:text-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <CreditCard size={23} />
            </div>

            <p className="text-sm font-medium text-slate-700">
              {search
                ? 'No membership plans match your search.'
                : 'No membership plans found.'}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {search
                ? 'Try searching with a different keyword.'
                : 'Add your first membership plan to get started.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Plan Name
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Duration
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Price
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPlans.map((plan) => (
                  <tr
                    key={plan.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <CreditCard size={17} />
                        </div>

                        <span className="text-sm font-semibold text-slate-800">
                          {plan.name}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-xs px-6 py-4 text-sm text-slate-500">
                      <span className="line-clamp-2">
                        {plan.description || 'No description provided'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="inline-flex items-center gap-2 text-sm text-slate-600">
                        <CalendarDays size={16} className="text-slate-400" />
                        {plan.durationInDays} days
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-slate-800">
                        ₱
                        {plan.price.toLocaleString('en-PH', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                          plan.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            plan.isActive ? 'bg-green-500' : 'bg-slate-400'
                          }`}
                        />
                        {plan.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Edit plan"
                          aria-label={`Edit ${plan.name}`}
                          onClick={() => openEditForm(plan)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete plan"
                          aria-label={`Delete ${plan.name}`}
                          onClick={() => openDeleteModal(plan)}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredPlans.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing {filteredPlans.length} of {plans.length} membership plans
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit Plan Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {editingPlanId !== null
                    ? 'Edit Membership Plan'
                    : 'Add Membership Plan'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {editingPlanId !== null
                    ? 'Update the details of this membership package.'
                    : 'Enter the details of the new membership package.'}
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

            <form onSubmit={handleSubmitPlan}>
              <div className="space-y-5 px-6 py-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Plan Name
                  </label>

                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="e.g. Monthly"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Description
                  </label>

                  <textarea
                    maxLength={500}
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Describe the membership plan..."
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Duration (Days)
                  </label>

                  <input
                    type="number"
                    required
                    min={1}
                    max={3650}
                    step={1}
                    value={formData.durationInDays}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        durationInDays: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Enter a duration between 1 and 3650 days.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Price (₱)
                  </label>

                  <input
                    type="number"
                    required
                    min={0.01}
                    max={9999999.99}
                    step={0.01}
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    placeholder="850.00"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {formError && (
                  <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {formError}
                  </div>
                )}
              </div>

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
                  disabled={saving}
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingPlanId !== null
                      ? 'Update Plan'
                      : 'Save Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={24} />
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                Delete Membership Plan?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Are you sure you want to delete the{' '}
                <span className="font-semibold text-slate-800">
                  {selectedPlan.name}
                </span>{' '}
                plan? This action cannot be undone.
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
                disabled={deleting}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeletePlan}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Plan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MembershipPlans
