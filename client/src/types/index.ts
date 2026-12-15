export type UserRole = 'CUSTOMER' | 'AGENT' | 'ADMIN'

export interface UserPreferences {
  emailNotifications: boolean
  desktopNotifications: boolean
}

export interface ApiError {
  status?: number
  message: string
  errors?: unknown[]
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatarUrl?: string
  isActive: boolean
  preferences: UserPreferences
  createdAt: string
  updatedAt: string
}

export interface TicketCategory {
  _id: string
  name: string
  description?: string
  isActive?: boolean
}

export interface TicketSummary {
  _id: string
  ticketNumber: string
  subject: string
  description: string
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CUSTOMER' | 'RESOLVED' | 'CLOSED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  customerId: string | { _id: string; name: string; email: string }
  assignedTo?: string | { _id: string; name: string; email: string }
  categoryId: string | TicketCategory
  resolvedAt?: string
  closedAt?: string
  createdAt: string
  updatedAt: string
}

export interface TicketComment {
  _id: string
  ticketId: string
  authorId: string | { _id: string; name: string; email: string; role: UserRole }
  message: string
  isInternal: boolean
  createdAt: string
}

export interface AuthResponse {
  success: boolean
  message: string
  data: {
    user: AuthUser
  }
}

export interface NotificationItem {
  _id: string
  title: string
  message: string
  type: 'TICKET_CREATED' | 'TICKET_ASSIGNED' | 'TICKET_UPDATED' | 'COMMENT_ADDED'
  relatedTicketId?: string
  isRead: boolean
  createdAt: string
}
