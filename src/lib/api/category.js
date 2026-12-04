"use server";

import { cacheLife, cacheTag } from "next/cache";
import { serverFetch } from "./core/server";

// Get all categories
export const getCategories = async () => {
  return serverFetch("categories");
};

const getCachedCategoriesData = async () => {
  "use cache";
  cacheTag("categories");
  try {
    const result = await getCategories();
    if (result?.success) {
      cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
      return result;
    }
    cacheLife({ stale: 30, revalidate: 5, expire: 60 });
    return result;
  } catch {
    cacheLife({ stale: 30, revalidate: 5, expire: 60 });
    return {
      success: false,
      message: "Could not connect to the category service.",
      data: [],
    };
  }
};

export const getCachedCategories = async () => {
  return getCachedCategoriesData();
};

// Get a single category
export const getCategoryById = async (categoryId) => {
  return serverFetch(`categories/${categoryId}`);
};
