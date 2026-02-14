import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://safedaughter.org";
  const lastModified = new Date();

  const routes = [
    "",
    "/programs",
    "/community",
    "/events",
    "/mentorship",
    "/support/report",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
