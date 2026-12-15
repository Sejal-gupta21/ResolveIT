import { Router } from "express";

import {
  assign,
  create,
  list,
  retrieve,
  update,
  updatePriority,
  updateStatus,
} from "../controllers/ticket.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { validateBody, validateQuery } from "../middleware/validate";
import {
  assignTicketSchema,
  createTicketSchema,
  updateTicketPrioritySchema,
  updateTicketSchema,
  updateTicketStatusSchema,
  ticketListSchema,
} from "../validators/ticket.validator";
import { createCommentSchema } from "../validators/comment.validator";
import {
  activities,
  create as createComment,
  list as listComments,
} from "../controllers/comment.controller";

export const ticketRouter = Router();

ticketRouter.use(authenticate);

ticketRouter.post(
  "/",
  authorize("CUSTOMER"),
  validateBody(createTicketSchema),
  create,
);
ticketRouter.get("/", validateQuery(ticketListSchema), list);
ticketRouter.get("/:id", retrieve);
ticketRouter.patch(
  "/:id",
  authorize("CUSTOMER", "AGENT", "ADMIN"),
  validateBody(updateTicketSchema),
  update,
);
ticketRouter.patch(
  "/:id/status",
  authorize("CUSTOMER", "AGENT", "ADMIN"),
  validateBody(updateTicketStatusSchema),
  updateStatus,
);
ticketRouter.patch(
  "/:id/assign",
  authorize("ADMIN"),
  validateBody(assignTicketSchema),
  assign,
);
ticketRouter.patch(
  "/:id/priority",
  authorize("AGENT", "ADMIN"),
  validateBody(updateTicketPrioritySchema),
  updatePriority,
);

ticketRouter.post(
  "/:id/comments",
  authorize("CUSTOMER", "AGENT", "ADMIN"),
  validateBody(createCommentSchema),
  createComment,
);
ticketRouter.get("/:id/comments", listComments);
ticketRouter.get("/:id/activities", activities);
