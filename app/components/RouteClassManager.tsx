"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const managedClasses = [
  "home-route",
  "docs-route",
  "admin-route",
  "standard-route",
];

export default function RouteClassManager() {
  const pathname = usePathname();

  useEffect(() => {
    const { body, documentElement } = document;
    body.classList.remove(...managedClasses);
    documentElement.classList.remove(...managedClasses);

    const isHome = pathname === "/";
    const isDocs = pathname === "/docs" || pathname.startsWith("/docs/");
    const isAdmin = pathname === "/admin";
    const nextClasses = [
      isHome && "home-route",
      isDocs && "docs-route",
      isAdmin && "admin-route",
      "standard-route",
    ].filter(Boolean) as string[];

    body.classList.add(...nextClasses);
    documentElement.classList.add(...nextClasses);

    return () => {
      body.classList.remove(...nextClasses);
      documentElement.classList.remove(...nextClasses);
    };
  }, [pathname]);

  return null;
}
