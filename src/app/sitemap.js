import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

const API_URL = "https://unitech-server-smoky.vercel.app/api/products";

const staticPages = [
  {
    url: SITE_URL,
    changeFrequency: "daily",
    priority: 1,
  },
  {
    url: `${SITE_URL}/products`,
    changeFrequency: "daily",
    priority: 0.9,
  },
  {
    url: `${SITE_URL}/brands`,
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/deals`,
    changeFrequency: "daily",
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/trending`,
    changeFrequency: "daily",
    priority: 0.8,
  },
  {
    url: `${SITE_URL}/about`,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    url: `${SITE_URL}/contact`,
    changeFrequency: "monthly",
    priority: 0.6,
  },
];

async function getAllActiveProducts() {
  try {
    const fetchPage = async (page) => {
      const response = await fetch(`${API_URL}?page=${page}&limit=100`, {
        next: { revalidate: 3600 },
      });

      if (!response.ok) {
        throw new Error(`Product API error: ${response.status}`);
      }

      return response.json();
    };

    // Fetch first page
    const firstPage = await fetchPage(1);

    if (!firstPage?.success || !Array.isArray(firstPage.data)) {
      return [];
    }

    const totalPages = Math.max(
      1,
      Number(firstPage.pagination?.totalPages) || 1,
    );

    let products = [...firstPage.data];

    // Fetch remaining pages
    if (totalPages > 1) {
      const remainingPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) =>
          fetchPage(index + 2),
        ),
      );

      for (const page of remainingPages) {
        if (page?.success && Array.isArray(page.data)) {
          products.push(...page.data);
        }
      }
    }

    return products.filter(
      (product) => product?._id && product.status === "Active",
    );
  } catch (error) {
    console.error("Sitemap product fetching failed:", error);
    return [];
  }
}

export default async function sitemap() {
  const products = await getAllActiveProducts();

  const productPages = products.map((product) => {
    const lastModified = product.updatedAt
      ? new Date(product.updatedAt)
      : product.createdAt
        ? new Date(product.createdAt)
        : undefined;

    return {
      url: `${SITE_URL}/products/${encodeURIComponent(product._id)}`,
      ...(lastModified && !Number.isNaN(lastModified.getTime())
        ? { lastModified }
        : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    };
  });

  return [...staticPages, ...productPages];
}
