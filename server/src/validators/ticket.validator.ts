import { z } from "zod";

import { TICKET_PRIORITIES, TICKET_STATUSES } from "../models/Ticket.model";

export const createTicketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(5)
    .max(200),
  description: z
    .string()
    .trim()
    .min(10)
    .max(5000),
  categoryId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid category ID"),
  priority: z.enum(TICKET_PRIORITIES).optional(),
});

export const updateTicketSchema = z
  .object({
    subject: z.string().trim().min(5).max(200).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    categoryId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, "Invalid category ID")
      .optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one update field is required",
  });

export const updateTicketStatusSchema = z.object({
  status: z.enum(TICKET_STATUSES),
});

export const assignTicketSchema = z.object({
  assignedTo: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid agent ID")
    .nullable()
    .optional(),
});

export const updateTicketPrioritySchema = z.object({
  priority: z.enum(TICKET_PRIORITIES),
});

export const ticketListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  categoryId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid category ID")
    .optional(),
  assignedTo: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid agent ID")
    .optional(),
  customerId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid customer ID")
    .optional(),
});
