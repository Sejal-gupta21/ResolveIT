import { Router } from "express";

import { authenticate } from "../middleware/authenticate";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";
import { authorize } from "../middleware/authorize";
import { validateBody } from "../middleware/validate";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/category.validator";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "../services/category.service";

export const categoryRouter = Router();

categoryRouter.use(authenticate);

categoryRouter.get(
  "/",
  asyncHandler(async (_request, response) => {
    const categories = await listCategories(false);
    sendSuccess(response, 200, "Categories retrieved successfully", {
      categories,
    });
  }),
);

categoryRouter.get(
  "/manage",
  authorize("ADMIN"),
  asyncHandler(async (_request, response) => {
    sendSuccess(response, 200, "Categories retrieved successfully", {
      categories: await listCategories(true),
    });
  }),
);
categoryRouter.post(
  "/",
  authorize("ADMIN"),
  validateBody(createCategorySchema),
  asyncHandler(async (request, response) => {
    const category = await createCategory(request.body);
    sendSuccess(response, 201, "Category created successfully", { category });
  }),
);
categoryRouter.patch(
  "/:id",
  authorize("ADMIN"),
  validateBody(updateCategorySchema),
  asyncHandler(async (request, response) => {
    const id = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;
    const category = await updateCategory(id, request.body);
    sendSuccess(response, 200, "Category updated successfully", { category });
  }),
);
categoryRouter.delete(
  "/:id",
  authorize("ADMIN"),
  asyncHandler(async (request, response) => {
    const id = Array.isArray(request.params.id)
      ? request.params.id[0]
      : request.params.id;
    const category = await deleteCategory(id);
    sendSuccess(response, 200, "Category deleted successfully", { category });
  }),
);
