import { MetadataRoute } from "next";
import { TAXONOMY } from "@/config/taxonomy";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  const staticPaths = [
    "",
    "/leadership",
    "/contact-us",
    "/advertise",
    "/newsletters",
    "/subscribe",
    "/sitemap",
    "/rss.xml",
    "/login",
  ];

  const categoryPaths: string[] = [];
  TAXONOMY.forEach((cat) => {
    categoryPaths.push(`/category/${cat.slug}`);
    cat.subcategories.forEach((sub) => {
      categoryPaths.push(`/category/${sub.slug}`);
    });
  });

  const unique = Array.from(new Set([...staticPaths, ...categoryPaths]));

  return unique.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : route.startsWith("/category") ? 0.8 : 0.6,
  }));
}
