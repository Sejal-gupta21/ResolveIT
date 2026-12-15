import { Types } from "mongoose";

import { Category } from "../models/Category.model";
import { Ticket } from "../models/Ticket.model";
import { User } from "../models/User.model";
import { Activity } from "../models/Activity.model";
import { ApiError } from "../utils/ApiError";
import { generateTicketNumber } from "../utils/generateTicketNumber";
import { createNotification } from "./notification.service";

interface AuthenticatedUser {
  id: Types.ObjectId;
  role: "CUSTOMER" | "AGENT" | "ADMIN";
}

const statusTransitions: Record<string, readonly string[]> = {
  OPEN: ["IN_PROGRESS", "WAITING_FOR_CUSTOMER", "CLOSED"],
  IN_PROGRESS: ["WAITING_FOR_CUSTOMER", "RESOLVED", "CLOSED"],
  WAITING_FOR_CUSTOMER: ["IN_PROGRESS", "RESOLVED", "CLOSED"],
  RESOLVED: ["CLOSED", "OPEN"],
  CLOSED: [],
};

function ensureValidObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid ID");
  }
  return new Types.ObjectId(id);
}

export async function findAccessibleTicket(ticketId: string, user: AuthenticatedUser) {
  ensureValidObjectId(ticketId);
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  if (user.role === "CUSTOMER" && ticket.customerId.toString() !== user.id.toString()) {
    throw new ApiError(403, "You do not have permission to access this ticket");
  }

  if (
    user.role === "AGENT" &&
    ticket.assignedTo?.toString() !== user.id.toString()
  ) {
    throw new ApiError(403, "You do not have permission to access this ticket");
  }

  return ticket;
}

export async function createTicket(
  user: AuthenticatedUser,
  input: {
    subject: string;
    description: string;
    categoryId: string;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  },
) {
  const categoryId = ensureValidObjectId(input.categoryId);
  const category = await Category.findOne({ _id: categoryId, isActive: true });
  if (!category) {
    throw new ApiError(400, "A valid active category is required");
  }

  const ticket = await Ticket.create({
    ticketNumber: await generateTicketNumber(),
    subject: input.subject,
    description: input.description,
    customerId: user.id,
    categoryId,
    priority: input.priority ?? "MEDIUM",
    status: "OPEN",
  });

  await Activity.create({
    ticketId: ticket._id,
    performedBy: user.id,
    action: "TICKET_CREATED",
    description: "The ticket was created",
  });

  await createNotification({
    userId: ticket.customerId,
    title: "Ticket created",
    message: `${ticket.ticketNumber} was created successfully`,
    type: "TICKET_CREATED",
    relatedTicketId: ticket._id,
    ticketNumber: ticket.ticketNumber,
  });

  return ticket;
}

export async function listTickets(
  user: AuthenticatedUser,
  filters: {
    page: number;
    limit: number;
    status?: string;
    priority?: string;
    categoryId?: string;
    assignedTo?: string;
    customerId?: string;
  },
) {
  const query: Record<string, unknown> = {};

  if (user.role === "CUSTOMER") {
    query.customerId = user.id;
  } else if (user.role === "AGENT") {
    query.assignedTo = user.id;
  }

  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.categoryId) query.categoryId = ensureValidObjectId(filters.categoryId);
  if (filters.assignedTo) query.assignedTo = ensureValidObjectId(filters.assignedTo);
  if (filters.customerId && user.role === "ADMIN") {
    query.customerId = ensureValidObjectId(filters.customerId);
  }

  const skip = (filters.page - 1) * filters.limit;
  const [tickets, total] = await Promise.all([
    Ticket.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(filters.limit)
      .populate("customerId", "name email")
      .populate("assignedTo", "name email")
      .populate("categoryId", "name"),
    Ticket.countDocuments(query),
  ]);

  return {
    tickets,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getTicket(ticketId: string, user: AuthenticatedUser) {
  const ticket = await findAccessibleTicket(ticketId, user);
  await ticket.populate([
    { path: "customerId", select: "name email" },
    { path: "assignedTo", select: "name email" },
    { path: "categoryId", select: "name description" },
  ]);
  return ticket;
}

export async function updateTicket(
  ticketId: string,
  user: AuthenticatedUser,
  input: { subject?: string; description?: string; categoryId?: string },
) {
  const ticket = await findAccessibleTicket(ticketId, user);
  if (user.role === "AGENT" && ticket.assignedTo?.toString() !== user.id.toString()) {
    throw new ApiError(403, "You can only update tickets assigned to you");
  }

  let categoryChanged = false;
  if (input.categoryId) {
    const categoryId = ensureValidObjectId(input.categoryId);
    const category = await Category.findOne({ _id: categoryId, isActive: true });
    if (!category) {
      throw new ApiError(400, "A valid active category is required");
    }
    ticket.categoryId = categoryId;
    categoryChanged = true;
  }
  if (input.subject) ticket.subject = input.subject;
  if (input.description) ticket.description = input.description;

  await ticket.save();
  if (categoryChanged) {
    await Activity.create({
      ticketId: ticket._id,
      performedBy: user.id,
      action: "CATEGORY_CHANGED",
      description: "The ticket category was changed",
    });
  }
  return ticket;
}

export async function updateTicketStatus(
  ticketId: string,
  user: AuthenticatedUser,
  status: string,
) {
  const ticket = await findAccessibleTicket(ticketId, user);
  if (user.role === "CUSTOMER") {
    if (ticket.status !== "RESOLVED" || status !== "OPEN") {
      throw new ApiError(400, "Customers can only reopen resolved tickets");
    }
  } else {
    if (!statusTransitions[ticket.status]?.includes(status)) {
      throw new ApiError(400, `Cannot change status from ${ticket.status} to ${status}`);
    }
  }

  const now = new Date();
  const previousStatus = ticket.status;
  ticket.status = status as typeof ticket.status;
  if (status === "RESOLVED") ticket.resolvedAt = now;
  if (status === "CLOSED") ticket.closedAt = now;
  if (status === "OPEN") {
    ticket.resolvedAt = undefined;
    ticket.closedAt = undefined;
  }

  await ticket.save();
  await Activity.create({
    ticketId: ticket._id,
    performedBy: user.id,
    action: "STATUS_CHANGED",
    oldValue: previousStatus,
    newValue: status,
    description: `The ticket status changed from ${previousStatus} to ${status}`,
  });
  await createNotification({
    userId: ticket.customerId,
    title: "Ticket status updated",
    message: `${ticket.ticketNumber} is now ${status.replaceAll("_", " ").toLowerCase()}`,
    type: "TICKET_UPDATED",
    relatedTicketId: ticket._id,
    ticketNumber: ticket.ticketNumber,
  });
  return ticket;
}

export async function assignTicket(
  ticketId: string,
  user: AuthenticatedUser,
  assignedTo?: string | null,
) {
  if (user.role !== "ADMIN") {
    throw new ApiError(403, "Only administrators can assign tickets");
  }

  const ticket = await findAccessibleTicket(ticketId, user);
  const previousAssignee = ticket.assignedTo?.toString();
  let agentId: Types.ObjectId | undefined;
  if (assignedTo) {
    agentId = ensureValidObjectId(assignedTo);
    const agent = await User.findOne({ _id: agentId, role: "AGENT", isActive: true });
    if (!agent) {
      throw new ApiError(400, "A valid active agent is required");
    }
    ticket.assignedTo = agentId;
  } else {
    ticket.assignedTo = undefined;
  }

  await ticket.save();
  await Activity.create({
    ticketId: ticket._id,
    performedBy: user.id,
    action: assignedTo ? "ASSIGNED" : "UNASSIGNED",
    oldValue: previousAssignee,
    newValue: assignedTo ?? undefined,
    description: assignedTo
      ? "The ticket was assigned to an agent"
      : "The ticket assignment was removed",
  });
  if (assignedTo) {
    if (!agentId) {
      throw new ApiError(500, "Ticket assignment context is missing");
    }
    await createNotification({
      userId: agentId,
      title: "Ticket assigned",
      message: `${ticket.ticketNumber} was assigned to you`,
      type: "TICKET_ASSIGNED",
      relatedTicketId: ticket._id,
      ticketNumber: ticket.ticketNumber,
    });
  }
  return ticket;
}

export async function updateTicketPriority(
  ticketId: string,
  user: AuthenticatedUser,
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT",
) {
  const ticket = await findAccessibleTicket(ticketId, user);
  if (user.role === "CUSTOMER") {
    throw new ApiError(403, "Customers cannot change ticket priority");
  }
  const previousPriority = ticket.priority;
  ticket.priority = priority;
  await ticket.save();
  await Activity.create({
    ticketId: ticket._id,
    performedBy: user.id,
    action: "PRIORITY_CHANGED",
    oldValue: previousPriority,
    newValue: priority,
    description: `The ticket priority changed from ${previousPriority} to ${priority}`,
  });
  return ticket;
}
