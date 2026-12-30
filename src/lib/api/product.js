'use server'

import { cacheLife, cacheTag, updateTag } from "next/cache";
import { protectedServerFetch, serverFetch, serverMutation } from "./core/server";
import { requireAdmin } from "@/lib/session";

const getProductsPath = (filters = {}) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null && value !== "") {
            query.set(key, String(value));
        }
    }
    const suffix = query.size ? `?${query.toString()}` : "";
    return `products${suffix}`;
};

export const getProducts = async (filters = {}, options = {}) => {
    return serverFetch(getProductsPath(filters), options);
};

export const getAdminProducts = async (filters = {}) => {
    await requireAdmin();
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null && value !== "") {
            query.set(key, String(value));
        }
    }
    const suffix = query.size ? `?${query.toString()}` : "";
    return protectedServerFetch(`products/admin${suffix}`);
};

const getCachedProductsData = async (filters) => {
    "use cache";
    cacheTag("products");
    try {
        const result = await serverFetch(getProductsPath(filters));
        if (result?.success) {
            cacheLife("minutes");
            return result;
        }
        cacheLife({ stale: 30, revalidate: 5, expire: 60 });
        return result;
    } catch {
        cacheLife({ stale: 30, revalidate: 5, expire: 60 });
        return {
            success: false,
            message: "Could not connect to the product service.",
            data: [],
        };
    }
};

export const getCachedProducts = async (filters = {}) => {
    return getCachedProductsData(filters);
};

export const getProductById = async (productId, options = {}) => {
    return serverFetch(`products/${productId}`, options);
};

const getCachedProductByIdData = async (productId) => {
    "use cache";
    cacheTag("products", `product-${productId}`);
    try {
        const result = await serverFetch(`products/${productId}`);
        if (result?.success) {
            cacheLife("minutes");
            return result;
        }
        cacheLife({ stale: 30, revalidate: 5, expire: 60 });
        return result;
    } catch {
        cacheLife({ stale: 30, revalidate: 5, expire: 60 });
        return {
            success: false,
            message: "Could not connect to the product service.",
            data: null,
        };
    }
};

export const getCachedProductById = async (productId) => {
    return getCachedProductByIdData(productId);
};

export const addProduct = async (productData) => {
    await requireAdmin();
    const result = await serverMutation('products', productData, 'POST');
    if (result?.success) updateTag("products");
    return result;
};

export const updateProduct = async (productId, productData) => {
    await requireAdmin();
    const result = await serverMutation(`products/${productId}`, productData, 'PATCH');
    if (result?.success) {
        updateTag("products");
        updateTag(`product-${productId}`);
    }
    return result;
};

export const deleteProduct = async (productId) => {
    await requireAdmin();
    const result = await serverMutation(`products/${productId}`, {}, 'DELETE');
    if (result?.success) {
        updateTag("products");
        updateTag(`product-${productId}`);
    }
    return result;
};
