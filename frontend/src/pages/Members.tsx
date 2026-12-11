
import { useEffect, useState } from 'react'
import {
  Users,
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
  UserRound,
} from 'lucide-react'

import {
  getMembers,
  createMember,
  updateMember,
  deleteMember,
  type Member,
  type CreateMemberRequest,
} from '../services/memberService'

const emptyForm: CreateMemberRequest = {
  firstName: '',
  lastName: '',
  email: '',
  contactNumber: '',
}

function Members() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] =
    useState<CreateMemberRequest>(emptyForm)
  const [editingMemberId, setEditingMemberId] =
    useState<number | null>(null)

  const fetchMembers = async () => {
    try {
      setError('')
      const data = await getMembers()
      setMembers(data)
    } catch (err) {
      console.error('Members API error:', err)
      setError('Unable to load members. Please check the API connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [])

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleEditMember = (member: Member) => {
    setEditingMemberId(member.id)
    setFormData({
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      contactNumber: member.contactNumber,
    })
    setFormError('')
    setShowForm(true)
  }

  const handleSubmitMember = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')

      if (editingMemberId !== null) {
        const updatedMember = await updateMember(
          editingMemberId,
          formData
        )

        setMembers((previous) =>
          previous.map((member) =>
            member.id === editingMemberId ? updatedMember : member
          )
        )
      } else {
        const newMember = await createMember(formData)
        setMembers((previous) => [newMember, ...previous])
      }

      setFormData(emptyForm)
      setEditingMemberId(null)
      setShowForm(false)
    } catch (err: unknown) {
      console.error('Save member error:', err)

      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err
      ) {
        const response = err.response as {
          data?: { message?: string; title?: string }
        }

        setFormError(
          response.data?.message ||
          response.data?.title ||
          'Unable to save member. Please check the information.'
        )
      } else {
        setFormError(
          'Unable to connect to the server. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  const handleAddMember = () => {
    setEditingMemberId(null)
    setFormData(emptyForm)
    setFormError('')
    setShowForm(true)
  }

  const handleCloseForm = () => {
    if (saving) return

    setShowForm(false)
    setEditingMemberId(null)
    setFormData(emptyForm)
    setFormError('')
  }

  const handleDeleteMember = async (member: Member) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.firstName} ${member.lastName}? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      setDeletingId(member.id)
      setError('')

      await deleteMember(member.id)

      setMembers((previous) =>
        previous.filter((item) => item.id !== member.id)
      )
    } catch (err: unknown) {
      console.error('Delete member error:', err)

      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err
      ) {
        const response = err.response as {
          data?: { message?: string; title?: string }
        }

        setError(
          response.data?.message ||
          response.data?.title ||
          'Unable to delete member.'
        )
      } else {
        setError(
          'Unable to connect to the server. Please try again.'
        )
      }
    } finally {
      setDeletingId(null)
    }
  }

  const filteredMembers = members.filter((member) => {
    const fullName =
      `${member.firstName} ${member.lastName}`.toLowerCase()
    const searchTerm = search.toLowerCase()

    return (
      fullName.includes(searchTerm) ||
      member.email.toLowerCase().includes(searchTerm)
    )
  })

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">
            Members
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage your gym members and their information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddMember}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {/* Members Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* Table Toolbar */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-800">
              All Members
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {members.length} registered members
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading && (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              Loading members...
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Please wait while we retrieve the member records.
            </p>
          </div>
        )}

        {error && (
          <div className="m-5 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Member</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Contact</th>
                  <th className="px-5 py-4 font-semibold">Date Joined</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-center font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <UserRound size={18} />
                        </div>
                        <span className="font-semibold text-slate-800">
                          {member.firstName} {member.lastName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {member.email}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {member.contactNumber}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                      {new Date(member.dateJoined).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          member.isActive
                            ? 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-200'
                            : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            member.isActive ? 'bg-green-500' : 'bg-slate-400'
                          }`}
                        />
                        {member.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditMember(member)}
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                          aria-label={`Edit ${member.firstName} ${member.lastName}`}
                          title="Edit Member"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteMember(member)}
                          disabled={deletingId === member.id}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label={`Delete ${member.firstName} ${member.lastName}`}
                          title="Delete Member"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredMembers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center"
                    >
                      <Users className="mx-auto mb-3 text-slate-300" size={30} />
                      <p className="font-medium text-slate-600">
                        No members found.
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Try another search term or register a new member.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Member Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7">

            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-800">
                  {editingMemberId !== null
                    ? 'Edit Member'
                    : 'Register New Member'}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {editingMemberId !== null
                    ? "Update the member's information below."
                    : "Enter the member's information below."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:opacity-50"
                aria-label="Close member form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitMember} className="space-y-4">

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  First Name
                </label>
                <input
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter first name"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Last Name
                </label>
                <input
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter last name"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  maxLength={255}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="example@email.com"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Number
                </label>
                <input
                  name="contactNumber"
                  type="tel"
                  value={formData.contactNumber}
                  onChange={handleInputChange}
                  maxLength={20}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="09XXXXXXXXX"
                />
              </div>

              {formError && (
                <p className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingMemberId !== null
                      ? 'Save Changes'
                      : 'Register Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Members
