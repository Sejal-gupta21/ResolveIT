import { api } from '../../services/api'
import type { AuthUser, TicketCategory } from '../../types'

export interface AdminAnalytics {
  totals: {
    totalTickets: number
    totalCustomers: number
    totalAgents: number
    openTickets: number
    inProgressTickets: number
    waitingTickets: number
    resolvedTickets: number
    closedTickets: number
    averageResolutionHours: number
  }
  ticketDistribution: {
    byStatus: Array<{ _id: string; count: number }>
    byPriority: Array<{ _id: string; count: number }>
    byCategory: Array<{ name: string; count: number }>
    monthlyTrends: Array<{ _id: string; count: number }>
  }
  agentWorkload: Array<{ agentId: string; name: string; count: number }>
}

export interface AdminAnalyticsResult {
  success: boolean
  data: {
    analytics: AdminAnalytics
  }
}

export interface UsersResult {
  success: boolean
  data: {
    users: AuthUser[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface CategoriesManageResult {
  success: boolean
  data: {
    categories: TicketCategory[]
  }
}

export interface AgentAnalytics {
  assigned: number
  open: number
  highPriority: number
  resolved: number
  averageResolutionHours: number
  statusCounts: Array<{ _id: string; count: number }>
  priorityCounts: Array<{ _id: string; count: number }>
}

export interface AgentAnalyticsResult {
  success: boolean
  data: {
    analytics: AgentAnalytics
  }
}

export interface CustomerAnalytics {
  total: number
  open: number
  inProgress: number
  resolved: number
}

export interface CustomerAnalyticsResult {
  success: boolean
  data: {
    analytics: CustomerAnalytics
  }
}

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAdminAnalytics: builder.query<AdminAnalyticsResult, {
      startDate?: string
      endDate?: string
    }>({
      query: (params = {}) => ({
        url: '/analytics/admin',
        params,
      }),
      providesTags: ['Analytics'],
    }),
    getAgentAnalytics: builder.query<AgentAnalyticsResult, {
      startDate?: string
      endDate?: string
    }>({
      query: (params = {}) => ({
        url: '/analytics/agent',
        params,
      }),
      providesTags: ['Analytics'],
    }),
    getCustomerAnalytics: builder.query<CustomerAnalyticsResult, void>({
      query: () => '/analytics/customer',
      providesTags: ['Analytics'],
    }),
    getUsers: builder.query<UsersResult, {
      page?: number
      limit?: number
      role?: string
      search?: string
    }>({
      query: (params = {}) => ({
        url: '/users',
        params,
      }),
      providesTags: ['Users'],
    }),
    updateUserStatus: builder.mutation<{ success: boolean }, {
      id: string
      isActive: boolean
    }>({
      query: ({ id, isActive }) => ({
        url: `/users/${id}/status`,
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: ['Users'],
    }),
    updateUserRole: builder.mutation<{ success: boolean }, {
      id: string
      role: 'CUSTOMER' | 'AGENT' | 'ADMIN'
    }>({
      query: ({ id, role }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['Users'],
    }),
    getManageCategories: builder.query<CategoriesManageResult, void>({
      query: () => '/categories/manage',
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation<{ success: boolean }, {
      name: string
      description?: string
    }>({
      query: (body) => ({
        url: '/categories',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation<{ success: boolean }, {
      id: string
      isActive?: boolean
      name?: string
      description?: string
    }>({
      query: ({ id, ...body }) => ({
        url: `/categories/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories'],
    }),
    assignTicket: builder.mutation<{ success: boolean }, {
      id: string
      assignedTo: string | null
    }>({
      query: ({ id, assignedTo }) => ({
        url: `/tickets/${id}/assign`,
        method: 'PATCH',
        body: { assignedTo },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Tickets', id },
        { type: 'Tickets', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetAdminAnalyticsQuery,
  useGetAgentAnalyticsQuery,
  useGetCustomerAnalyticsQuery,
  useGetUsersQuery,
  useUpdateUserStatusMutation,
  useUpdateUserRoleMutation,
  useGetManageCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useAssignTicketMutation,
} = adminApi
