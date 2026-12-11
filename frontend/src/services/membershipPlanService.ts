
import api from './api'

export type MembershipPlan = {
  id: number
  name: string
  description: string
  durationInDays: number
  price: number
  isActive: boolean
}

export type CreateMembershipPlanRequest = {
  name: string
  description: string
  durationInDays: number
  price: number
}

export const getMembershipPlans = async (): Promise<MembershipPlan[]> => {
  const response = await api.get<MembershipPlan[]>('/membershipplans')
  return response.data
}

export const createMembershipPlan = async (
  plan: CreateMembershipPlanRequest
): Promise<MembershipPlan> => {
  const response = await api.post<MembershipPlan>('/membershipplans', plan)
  return response.data
}

export const updateMembershipPlan = async (
  id: number,
  plan: CreateMembershipPlanRequest
): Promise<MembershipPlan> => {
  const response = await api.put<MembershipPlan>(`/membershipplans/${id}`, plan)
  return response.data
}

export const deleteMembershipPlan = async (id: number): Promise<void> => {
  await api.delete(`/membershipplans/${id}`)
}
