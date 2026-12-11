
import api from './api'

export type MemberSubscription = {
  id: number
  memberId: number
  memberName: string
  membershipPlanId: number
  membershipPlanName: string
  startDate: string
  endDate: string
  status: number
}

export type CreateMemberSubscriptionRequest = {
  memberId: number
  membershipPlanId: number
  startDate: string
}

export const getMemberSubscriptions = async (): Promise<MemberSubscription[]> => {
  const response = await api.get<MemberSubscription[]>('/membersubscriptions')
  return response.data
}

export const createMemberSubscription = async (
  subscription: CreateMemberSubscriptionRequest
): Promise<MemberSubscription> => {
  const response = await api.post<MemberSubscription>(
    '/membersubscriptions',
    subscription
  )
  return response.data
}

export const updateMemberSubscription = async (
  id: number,
  subscription: CreateMemberSubscriptionRequest
): Promise<MemberSubscription> => {
  const response = await api.put<MemberSubscription>(
    `/membersubscriptions/${id}`,
    subscription
  )
  return response.data
}

export const deleteMemberSubscription = async (id: number): Promise<void> => {
  await api.delete(`/membersubscriptions/${id}`)
}
