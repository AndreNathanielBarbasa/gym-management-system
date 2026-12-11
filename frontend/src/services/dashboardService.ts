
import api from './api'

export type DashboardSummary = {
  totalMembers: number
  activeMembers: number
  inactiveMembers: number
  totalMembershipPlans: number
  activeMembershipPlans: number
  totalSubscriptions: number
  activeSubscriptions: number
  upcomingSubscriptions: number
  expiredSubscriptions: number
  cancelledSubscriptions: number
}

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await api.get<DashboardSummary>('/dashboard/summary')

  return response.data
}
