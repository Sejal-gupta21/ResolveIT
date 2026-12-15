import { Types } from "mongoose";

import { Category } from "../models/Category.model";
import { Ticket } from "../models/Ticket.model";
import { ApiError } from "../utils/ApiError";

export async function listCategories(includeInactive = false) {
  const query = includeInactive ? {} : { isActive: true };
  return Category.find(query).sort({ name: 1 });
}

export async function createCategory(input: {
  name: string;
  description?: string;
}) {
  const existing = await Category.findOne({
    name: { $regex: `^${escapeRegex(input.name)}$`, $options: "i" },
  });
  if (existing) {
    throw new ApiError(409, "A category with this name already exists");
  }
  return Category.create(input);
}

export async function updateCategory(
  categoryId: string,
  input: { name?: string; description?: string; isActive?: boolean },
) {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new ApiError(400, "Invalid category ID");
  }
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  if (input.name !== undefined) {
    const existing = await Category.findOne({
      _id: { $ne: category._id },
      name: { $regex: `^${escapeRegex(input.name)}$`, $options: "i" },
    });
    if (existing) {
      throw new ApiError(409, "A category with this name already exists");
    }
    category.name = input.name;
  }
  if (input.description !== undefined) category.description = input.description;
  if (input.isActive !== undefined) category.isActive = input.isActive;

  await category.save();
  return category;
}

export async function deleteCategory(categoryId: string) {
  if (!Types.ObjectId.isValid(categoryId)) {
    throw new ApiError(400, "Invalid category ID");
  }
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  const referenced = await Ticket.exists({ categoryId: category._id });
  if (referenced) {
    throw new ApiError(
      409,
      "Category cannot be deleted because it is referenced by tickets",
    );
  }

  await category.deleteOne();
  return category;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
