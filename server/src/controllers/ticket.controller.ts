import type { Request, Response } from "express";

import {
  assignTicket,
  createTicket,
  getTicket,
  listTickets,
  updateTicket,
  updateTicketPriority,
  updateTicketStatus,
} from "../services/ticket.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";

function requireUser(request: Request) {
  if (!request.user) {
    throw new Error("Authenticated user context is missing");
  }
  return request.user;
}

export const create = asyncHandler(async (request: Request, response: Response) => {
  const ticket = await createTicket(requireUser(request), request.body);
  sendSuccess(response, 201, "Ticket created successfully", { ticket });
});

export const list = asyncHandler(async (request: Request, response: Response) => {
  const result = await listTickets(requireUser(request), {
    page: Number(request.query.page ?? 1),
    limit: Number(request.query.limit ?? 20),
    status: typeof request.query.status === "string" ? request.query.status : undefined,
    priority: typeof request.query.priority === "string" ? request.query.priority : undefined,
    categoryId: typeof request.query.categoryId === "string" ? request.query.categoryId : undefined,
    assignedTo: typeof request.query.assignedTo === "string" ? request.query.assignedTo : undefined,
    customerId: typeof request.query.customerId === "string" ? request.query.customerId : undefined,
  });
  sendSuccess(response, 200, "Tickets retrieved successfully", result);
});

export const retrieve = asyncHandler(async (request: Request, response: Response) => {
  const ticketId = Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
  const ticket = await getTicket(ticketId, requireUser(request));
  sendSuccess(response, 200, "Ticket retrieved successfully", { ticket });
});

export const update = asyncHandler(async (request: Request, response: Response) => {
  const ticketId = Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
  const ticket = await updateTicket(
    ticketId,
    requireUser(request),
    request.body,
  );
  sendSuccess(response, 200, "Ticket updated successfully", { ticket });
});

export const updateStatus = asyncHandler(async (request: Request, response: Response) => {
  const ticketId = Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
  const ticket = await updateTicketStatus(
    ticketId,
    requireUser(request),
    request.body.status,
  );
  sendSuccess(response, 200, "Ticket status updated successfully", { ticket });
});

export const assign = asyncHandler(async (request: Request, response: Response) => {
  const ticketId = Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
  const ticket = await assignTicket(
    ticketId,
    requireUser(request),
    request.body.assignedTo,
  );
  sendSuccess(response, 200, "Ticket assignment updated successfully", { ticket });
});

export const updatePriority = asyncHandler(async (request: Request, response: Response) => {
  const ticketId = Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
  const ticket = await updateTicketPriority(
    ticketId,
    requireUser(request),
    request.body.priority,
  );
  sendSuccess(response, 200, "Ticket priority updated successfully", { ticket });
});
