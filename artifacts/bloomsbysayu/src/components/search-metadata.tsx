import { useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { categories, products } from "@/data/products";
import { searchSite } from "@/data/search";

function meta(key: string, content: string, property = false) {
  const attr = property ? "property" : "name";
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function SearchMetadata() {
  const [location] = useLocation();
  const query = useSearch();
  useEffect(() => {
    const pathname = location.replace(/\/+$/, "") || "/";
    const params = new URLSearchParams(query);
    const product = products.find((p) => pathname === `/product/${p.id}`);
    const category = pathname === "/shop"
      ? categories.find((c) => c.slug === params.get("c") && products.some((p) => p.category === c.slug))
      : undefined;
    const page = searchSite.pages.find((p) => p.path === pathname);
    const title = product ? `${product.name} | BloomsbySayu`
      : category ? `${category.name} | BloomsbySayu` : page?.title || "Page Not Found | BloomsbySayu";
    const description = product ? product.description.replace(/\s+/g, " ").slice(0, 160)
      : category ? `${category.blurb}. Discover handmade ${category.name.toLowerCase()} and lasting floral gifts from BloomsbySayu.`
      : page?.description || searchSite.description;
    const canonicalPath = category ? `/shop?c=${encodeURIComponent(category.slug)}` : pathname;
    const url = `${searchSite.origin}${canonicalPath}`;
    const image = product
      ? new URL(product.image, `${searchSite.origin}/`).href
      : `${searchSite.origin}/images/bloomsbysayu-social.jpg`;
    document.title = title;
    meta("description", description);
    meta("robots", (!page && !product) || params.has("q") ? "noindex, follow" : "index, follow");
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;
    for (const [key, value] of Object.entries({
      "og:title": title, "og:description": description, "og:url": url,
      "og:image": image, "og:image:secure_url": image,
      "og:image:type": product ? "image/webp" : "image/jpeg",
      "og:image:alt": product ? product.name : "BloomsbySayu — handmade forever flowers",
    })) meta(key, value, true);
    if (product) {
      document.head.querySelector('meta[property="og:image:width"]')?.remove();
      document.head.querySelector('meta[property="og:image:height"]')?.remove();
    } else {
      meta("og:image:width", "1200", true);
      meta("og:image:height", "630", true);
    }
    meta("twitter:title", title);
    meta("twitter:description", description);
    meta("twitter:image", image);
    meta("twitter:image:alt", product ? product.name : "BloomsbySayu — handmade forever flowers");
  }, [location, query]);
  return null;
}
