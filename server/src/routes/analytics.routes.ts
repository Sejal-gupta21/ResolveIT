import { Router } from "express";

import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";
import {
  getAdminAnalytics,
  getAgentAnalytics,
} from "../services/analytics.service";
import { Ticket } from "../models/Ticket.model";
import { ApiError } from "../utils/ApiError";
import { z } from "zod";

const dateRangeSchema = z.object({
  startDate: z.string().datetime({ offset: true }).optional(),
  endDate: z.string().datetime({ offset: true }).optional(),
}).refine((value) => {
  if (!value.startDate || !value.endDate) return true;
  return new Date(value.startDate) <= new Date(value.endDate);
}, {
  message: "startDate must be before or equal to endDate",
});

function parseDateRange(query: Record<string, unknown>) {
  const parsed = dateRangeSchema.parse(query);
  return {
    startDate: parsed.startDate ? new Date(parsed.startDate) : undefined,
    endDate: parsed.endDate ? new Date(parsed.endDate) : undefined,
  };
}

export const analyticsRouter = Router();

analyticsRouter.use(authenticate);

analyticsRouter.get(
  "/admin",
  authorize("ADMIN"),
  asyncHandler(async (request, response) => {
    const { startDate, endDate } = parseDateRange(
      request.query as Record<string, unknown>,
    );
    sendSuccess(response, 200, "Admin analytics retrieved successfully", {
      analytics: await getAdminAnalytics(startDate, endDate),
    });
  }),
);

analyticsRouter.get(
  "/agent",
  authorize("AGENT", "ADMIN"),
  asyncHandler(async (request, response) => {
    if (!request.user) throw new ApiError(401, "Authentication required");
    const { startDate, endDate } = parseDateRange(
      request.query as Record<string, unknown>,
    );
    sendSuccess(response, 200, "Agent analytics retrieved successfully", {
      analytics: await getAgentAnalytics(request.user.id, startDate, endDate),
    });
  }),
);

analyticsRouter.get(
  "/customer",
  authorize("CUSTOMER"),
  asyncHandler(async (request, response) => {
    if (!request.user) throw new ApiError(401, "Authentication required");
    const [total, open, inProgress, resolved] = await Promise.all([
      Ticket.countDocuments({ customerId: request.user.id }),
      Ticket.countDocuments({ customerId: request.user.id, status: "OPEN" }),
      Ticket.countDocuments({ customerId: request.user.id, status: "IN_PROGRESS" }),
      Ticket.countDocuments({ customerId: request.user.id, status: "RESOLVED" }),
    ]);
    sendSuccess(response, 200, "Customer analytics retrieved successfully", {
      analytics: { total, open, inProgress, resolved },
    });
  }),
);
