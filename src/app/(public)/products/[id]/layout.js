import { getCachedProductById } from "@/lib/api/product";
import { createNoIndexMetadata, createPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const response = await getCachedProductById(id);
  const product = response?.success ? response.data : null;

  if (!product) {
    return createNoIndexMetadata(
      "Product Not Found",
      "This product is not currently available from UniTech.",
    );
  }

  const productName =
    typeof product.name === "string" && product.name.trim()
      ? product.name.trim()
      : "Technology & Gadgets Store";
  const description =
    typeof product.description === "string" && product.description.trim()
      ? product.description
      : `Shop ${productName} from UniTech, your source for Technology & Gadgets Store and everyday tech in Noakhali, Bangladesh.`;
  const image = Array.isArray(product.images) ? product.images[0] : undefined;

  return createPageMetadata({
    title: productName,
    description,
    path: `/products/${encodeURIComponent(id)}`,
    image,
  });
}

export default function ProductDetailsLayout({ children }) {
  return children;
}
