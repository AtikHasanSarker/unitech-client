export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://unitechbd.vercel.app"
).replace(/\/+$/, "");

const DEFAULT_IMAGE = "/images/banner1.png";

const normalizeDescription = (description) => {
  const normalized = String(description || "").replace(/\s+/g, " ").trim();
  return normalized.length > 160
    ? `${normalized.slice(0, 157).trimEnd()}...`
    : normalized;
};

export function createPageMetadata({ title, description, path, image }) {
  const pageDescription = normalizeDescription(description);
  const canonicalUrl = new URL(path, SITE_URL).toString();
  const socialImage = image || DEFAULT_IMAGE;
  const socialTitle = `${title} | UniTech`;

  return {
    title,
    description: pageDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: socialTitle,
      description: pageDescription,
      url: canonicalUrl,
      siteName: "UniTech",
      locale: "en_BD",
      type: "website",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: pageDescription,
      images: [socialImage],
    },
  };
}

export function createNoIndexMetadata(title, description) {
  const socialTitle = `${title} | UniTech`;

  return {
    title,
    description,
    openGraph: {
      title: socialTitle,
      description,
      siteName: "UniTech",
      type: "website",
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description,
    },
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}
