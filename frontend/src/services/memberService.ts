
import api from './api'

export type Member = {
  id: number
  firstName: string
  lastName: string
  email: string
  contactNumber: string
  dateJoined: string
  isActive: boolean
}

export type CreateMemberRequest = {
  firstName: string
  lastName: string
  email: string
  contactNumber: string
}

export const getMembers = async (): Promise<Member[]> => {
  const response = await api.get<Member[]>('/members')
  return response.data
}

export const createMember = async (
  member: CreateMemberRequest
): Promise<Member> => {
  const response = await api.post<Member>('/members', member)
  return response.data
}

export const updateMember = async (
  id: number,
  member: CreateMemberRequest
): Promise<Member> => {
  const response = await api.put<Member>(`/members/${id}`, member)
  return response.data
}

export const deleteMember = async (id: number): Promise<void> => {
  await api.delete(`/members/${id}`)
}
