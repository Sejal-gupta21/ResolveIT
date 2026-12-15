import { api } from '../../services/api'
import type { TicketComment, TicketCategory, TicketSummary } from '../../types'

export interface TicketListResult {
  success: boolean
  message: string
  data: {
    tickets: TicketSummary[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface TicketResult {
  success: boolean
  message: string
  data: {
    ticket: TicketSummary
  }
}

export interface CategoriesResult {
  success: boolean
  message: string
  data: {
    categories: TicketCategory[]
  }
}

export interface CommentsResult {
  success: boolean
  message: string
  data: {
    comments: TicketComment[]
  }
}

export interface TicketActivity {
  _id: string
  action: string
  description: string
  createdAt: string
}

export interface ActivitiesResult {
  success: boolean
  message: string
  data: {
    activities: TicketActivity[]
  }
}

export interface CommentResult {
  success: boolean
  message: string
  data: {
    comment: TicketComment
  }
}

export interface TicketListFilters {
  page?: number
  limit?: number
  status?: string
  priority?: string
  categoryId?: string
}

const ticketApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getTickets: builder.query<TicketListResult, TicketListFilters>({
      query: (filters = {}) => ({
        url: '/tickets',
        params: filters,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.tickets.map(({ _id }) => ({
                type: 'Tickets' as const,
                id: _id,
              })),
              { type: 'Tickets' as const, id: 'LIST' },
            ]
          : [{ type: 'Tickets' as const, id: 'LIST' }],
    }),
    getTicket: builder.query<TicketResult, string>({
      query: (id) => `/tickets/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Tickets', id }],
    }),
    getCategories: builder.query<CategoriesResult, void>({
      query: () => '/categories',
      providesTags: ['Categories'],
    }),
    getComments: builder.query<CommentsResult, string>({
      query: (id) => `/tickets/${id}/comments`,
      providesTags: (_result, _error, id) => [{ type: 'Tickets', id: `COMMENTS-${id}` }],
    }),
    getActivities: builder.query<ActivitiesResult, string>({
      query: (id) => `/tickets/${id}/activities`,
      providesTags: (_result, _error, id) => [{ type: 'Tickets', id: `ACTIVITY-${id}` }],
    }),
    createTicket: builder.mutation<TicketResult, {
      subject: string
      description: string
      categoryId: string
      priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
    }>({
      query: (body) => ({
        url: '/tickets',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Tickets', id: 'LIST' }],
    }),
    updateTicketStatus: builder.mutation<TicketResult, {
      id: string
      status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CUSTOMER' | 'RESOLVED' | 'CLOSED'
    }>({
      query: ({ id, status }) => ({
        url: `/tickets/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Tickets', id },
        { type: 'Tickets', id: 'LIST' },
      ],
    }),
    updateTicketPriority: builder.mutation<TicketResult, {
      id: string
      priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
    }>({
      query: ({ id, priority }) => ({
        url: `/tickets/${id}/priority`,
        method: 'PATCH',
        body: { priority },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Tickets', id },
        { type: 'Tickets', id: 'LIST' },
      ],
    }),
    createComment: builder.mutation<CommentResult, {
      id: string
      message: string
      isInternal?: boolean
    }>({
      query: ({ id, message, isInternal = false }) => ({
        url: `/tickets/${id}/comments`,
        method: 'POST',
        body: { message, isInternal },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Tickets', id: `COMMENTS-${id}` },
      ],
    }),
  }),
})

export const {
  useGetTicketsQuery,
  useGetTicketQuery,
  useGetCategoriesQuery,
  useGetCommentsQuery,
  useGetActivitiesQuery,
  useCreateTicketMutation,
  useUpdateTicketStatusMutation,
  useUpdateTicketPriorityMutation,
  useCreateCommentMutation,
} = ticketApi
