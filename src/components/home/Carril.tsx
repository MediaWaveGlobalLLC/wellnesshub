"use client";

import { useRef, type ReactNode } from "react";

import { useLang } from "@/lib/i18n";
import { ChevronIcon } from "@/components/icons";

/** Carril horizontal con flechas. Con el dedo o el trackpad se arrastra igual. */
export function Carril({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
  const es = useLang().lang === "es";
  const lista = useRef<HTMLUListElement>(null);

  const mover = (sentido: 1 | -1) =>
    lista.current?.scrollBy({ left: sentido * lista.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <>
      <div className="mx-auto flex max-w-[90rem] items-end justify-between gap-6 px-5 sm:px-8">
        {titulo}
        <div className="hidden shrink-0 gap-2 md:flex">
          {([-1, 1] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => mover(s)}
              aria-label={s < 0 ? (es ? "Anterior" : "Previous") : es ? "Siguiente" : "Next"}
              className="btn-fluido btn-pill flex w-12 items-center justify-center border-[1.5px] border-espresso/40 text-espresso hover:text-leche"
            >
              <ChevronIcon size={20} className={s < 0 ? "rotate-90" : "-rotate-90"} />
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={lista}
        className="carril cartas mt-10 flex gap-4 px-5 pb-2 [scroll-padding-inline:1.25rem] sm:gap-5 sm:px-8 sm:[scroll-padding-inline:2rem]"
      >
        {children}
      </ul>
    </>
  );
}
