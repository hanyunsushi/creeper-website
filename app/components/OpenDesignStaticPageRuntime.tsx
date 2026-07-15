"use client";

import { useEffect } from "react";

const scrollRootPages = new Set(["pricing", "contact", "docs", "team"]);

export default function OpenDesignStaticPageRuntime({ page }: { page: string }) {
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const routeClass = `od-static-route--${page}`;
    const scrollRoot = scrollRootPages.has(page);

    root.classList.remove("od-smooth-scroll");
    body.classList.remove("od-smooth-scroll");
    root.classList.add("od-static-route", routeClass);
    body.classList.add("od-static-route", routeClass);

    if (scrollRoot) {
      root.classList.add("od-static-scroll-route");
      body.classList.add("od-static-scroll-route");
    }

    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event("page-component-ready"));
    });

    return () => {
      root.classList.remove("od-static-route", routeClass, "od-static-scroll-route");
      body.classList.remove("od-static-route", routeClass, "od-static-scroll-route");
    };
  }, [page]);

  return null;
}
