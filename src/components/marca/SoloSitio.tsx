"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Lo que solo se pinta en la web pública.
 *
 * El panel tiene su propio menú. Con la cabecera, el pie y la barra de la cuenta
 * alrededor, quien administra veía tres navegaciones a la vez.
 */
export function SoloSitio({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
