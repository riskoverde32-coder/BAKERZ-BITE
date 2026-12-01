import { useCallback, useEffect, useState } from "react";

// Hash URLs (#/menu/cakes) work on GitHub Pages without server setup.
const pages = [
  "Home",
  "Menu",
  "Gallery",
  "Offers",
  "About",
  "Contact",
  "FAQ",
  "SiteMap",
];

export function parseHash(hash) {
  const [pageSlug = "", categorySlug = ""] = hash
    .replace(/^#\/?/, "")
    .toLowerCase()
    .split("/");

  const page = pages.find((name) => name.toLowerCase() === pageSlug) || "Home";
  return { page, category: page === "Menu" ? categorySlug : "" };
}

export function buildHash(page, category) {
  const base = page === "Home" ? "#/" : `#/${page.toLowerCase()}`;
  return category ? `${base}/${category.toLowerCase()}` : base;
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (route.page === "Offers") {
      document.getElementById("offers")?.scrollIntoView?.();
    } else {
      window.scrollTo(0, 0);
    }
  }, [route]);

  const navigate = useCallback((page, category = "") => {
    const hash = buildHash(page, category);

    if (window.location.hash === hash) {
      setRoute(parseHash(hash));
    } else {
      window.location.hash = hash;
    }
  }, []);

  return [route, navigate];
}
