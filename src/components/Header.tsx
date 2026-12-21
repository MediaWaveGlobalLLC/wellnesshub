"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { useLang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { NAV_PRINCIPAL } from "@/lib/nav";
import { BRAND_ASSETS } from "@/lib/brand-assets.generated";
import { PinIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { EstadoLocal } from "@/components/marca/EstadoLocal";
import { useSesion } from "@/lib/sesion";
import { BotonSalir } from "@/components/perfil/BotonSalir";
import { cn } from "@/lib/cn";

/**
 * Header — DEC-016.
 *
 * Navegación pegada al logotipo a la izquierda; a la derecha, lo que se hace:
 * llegar, entrar y pedir. Siempre sólido (docs/01 prohíbe el desenfoque), y la
 * sección actual se marca con una barra en el borde inferior.
 */
export function Header() {
  const { lang, setLang, t } = useLang();
  const pathname = usePathname();
  const [bajado, setBajado] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setBajado(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Con el menú móvil abierto la página de detrás no se desplaza, y Escape cierra.
  useEffect(() => {
    if (!open) return;
    const cerrar = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", cerrar);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", cerrar);
    };
  }, [open]);

  const es = lang === "es";
  /*
    Mientras no se sabe si hay sesión se pintan las entradas de «sin sesión»:
    quedarse sin ninguna puerta a la cuenta es peor que enseñar «Entrar» un
    instante de más.
  */
  const conSesion = useSesion() === true;

  const enlacesMovil = conSesion
    ? [{ href: "/perfil", texto: es ? "Mi cuenta" : "My account" }]
    : [
        { href: "/iniciar-sesion", texto: es ? "Iniciar sesión" : "Sign in" },
        { href: "/registro", texto: es ? "Crear cuenta" : "Create account" },
      ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 bg-surface transition-shadow duration-300",
        bajado && !open && "shadow-soft"
      )}
    >
      <div className="mx-auto flex h-[var(--alto-cabecera)] max-w-[90rem] items-center gap-8 px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="shrink-0"
          aria-label="SIEMBRA — Inicio"
        >
          <Image
            src={BRAND_ASSETS.siembraLogoNegro.src}
            alt="SIEMBRA — Wellness Hub | Coffee &amp; Matcha Bar"
            width={160}
            height={90}
            priority
            className="h-14 w-auto"
          />
        </Link>

        <nav className="hidden h-full items-stretch gap-1 lg:flex" aria-label="Principal">
          {NAV_PRINCIPAL.map((item) => {
            const activo = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={activo ? "page" : undefined}
                className="group relative flex items-center whitespace-nowrap px-3 text-[0.95rem] font-semibold text-espresso"
              >
                {t(item)}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-3 bottom-0 h-1 origin-left bg-terracota transition-transform duration-300",
                    activo ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <Link
            href="/visitanos"
            className="hidden items-center gap-1.5 whitespace-nowrap text-sm font-medium text-espresso transition-colors hover:text-terracota xl:flex"
          >
            <PinIcon size={18} />
            {es ? "Cómo llegar" : "Find us"}
          </Link>

          <button
            onClick={() => setLang(es ? "en" : "es")}
            className="hidden h-11 min-w-11 text-sm font-semibold text-espresso transition-colors hover:text-terracota sm:block"
            aria-label={es ? "Switch to English" : "Cambiar a español"}
          >
            {es ? "EN" : "ES"}
          </button>

          <Link
            href={conSesion ? "/perfil" : "/iniciar-sesion"}
            className="hidden whitespace-nowrap text-sm font-semibold text-espresso transition-colors hover:text-terracota md:block"
          >
            {conSesion ? (es ? "Mi cuenta" : "Account") : es ? "Entrar" : "Sign in"}
          </Link>

          {/* En teléfono el botón es siempre pedir; en escritorio, quien no tiene
              cuenta ve la puerta al Club. */}
          <ButtonLink
            href="/pedir"
            size="md"
            className={cn("min-h-11 whitespace-nowrap", !conSesion && "md:hidden")}
          >
            {es ? "Pedir" : "Order"}
          </ButtonLink>
          {!conSesion && (
            <ButtonLink
              href="/registro"
              size="md"
              className="min-h-11 whitespace-nowrap max-md:hidden"
            >
              {es ? "Únete al Club" : "Join the Club"}
            </ButtonLink>
          )}

          <button
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 flex-col items-center justify-center gap-[7px] text-espresso lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
          >
            <span
              className={cn(
                "h-0.5 w-6 bg-current transition-transform duration-300",
                open && "translate-y-[4.5px] rotate-45"
              )}
            />
            <span
              className={cn(
                "h-0.5 w-6 bg-current transition-transform duration-300",
                open && "-translate-y-[4.5px] -rotate-45"
              )}
            />
          </button>
        </div>
      </div>

      {/* Render condicional simple: abierto o no existe. Una versión anterior lo
          animaba desde opacidad cero y, sin animación, se abría invisible. */}
      {open && (
        <nav
          id="menu-movil"
          aria-label="Principal móvil"
          data-lenis-prevent
          className="flex h-[calc(100dvh-var(--alto-cabecera))] flex-col overflow-y-auto bg-forest px-5 pb-8 pt-6 text-avena sm:px-8 lg:hidden"
        >
          <ul>
            {NAV_PRINCIPAL.map((item, i) => (
              <li key={item.href} className="overflow-hidden">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="letra block py-2 font-display text-[2.6rem] leading-tight tracking-[-0.02em] aria-[current]:text-matcha"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {t(item)}
                </Link>
              </li>
            ))}
          </ul>

          {/*
            La cuenta, dentro del menú: en móvil la barra solo tiene sitio para
            logo, pedir y hamburguesa. Sin sesión van las dos puertas, porque
            entrar y darse de alta son intenciones distintas.
          */}
          <ul className="mt-8 grid gap-1 border-t border-avena/25 pt-6 text-lg font-semibold">
            {[...enlacesMovil, { href: "/visitanos", texto: es ? "Cómo llegar" : "Find us" }].map(
              (e) => (
                <li key={e.href}>
                  <Link href={e.href} onClick={() => setOpen(false)} className="block py-2">
                    {e.texto}
                  </Link>
                </li>
              )
            )}
            {conSesion && (
              <li>
                {/* En móvil el perfil se abre a menudo desde un teléfono prestado
                    o la tablet del mostrador: salir tiene que estar aquí. */}
                <BotonSalir
                  etiqueta={es ? "Cerrar sesión" : "Sign out"}
                  className="block py-2 disabled:opacity-50"
                />
              </li>
            )}
          </ul>

          <div className="mt-auto flex items-end justify-between gap-4 pt-10 text-sm">
            <p className="leading-relaxed">
              <EstadoLocal className="font-semibold" />
              <br />
              {SITE.address.split(",").slice(0, 2).join(",")}
            </p>
            <button
              onClick={() => setLang(es ? "en" : "es")}
              className="min-h-11 shrink-0 font-semibold underline underline-offset-4"
            >
              {es ? "English" : "Español"}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}