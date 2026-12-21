"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Desplazamiento con inercia para la rueda del ratón.
 *
 * Solo donde aporta: puntero fino y sin `prefers-reduced-motion`. En táctil el
 * sistema ya tiene su propia inercia y sustituirla la empeora. En el panel de
 * administración y en `/pedir` no corre: ahí se trabaja, no se pasea.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const activo = !pathname.startsWith("/admin") && !pathname.startsWith("/pedir");

  useEffect(() => {
    if (!activo) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const instancia = new Lenis({ lerp: 0.115, anchors: { offset: -96 } });
    lenis.current = instancia;

    // Un solo reloj para los dos: si cada uno pide sus fotogramas, lo que va
    // atado al scroll llega uno tarde y tiembla.
    const paso = (s: number) => instancia.raf(s * 1000);
    instancia.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(paso);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(paso);
      instancia.destroy();
      lenis.current = null;
    };
  }, [activo]);

  // Al cambiar de página se corta la inercia que traía la anterior.
  useEffect(() => {
    lenis.current?.stop();
    lenis.current?.start();
  }, [pathname]);

  return null;
}