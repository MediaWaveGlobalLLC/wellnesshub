import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * GSAP con sus plugins ya registrados. Todo el sitio lo importa de aquí.
 *
 * Regla de la casa: el HTML y el CSS dejan la página TERMINADA, y GSAP anima
 * hacia ese estado (`from`), nunca desde un `opacity: 0` escrito en el
 * servidor. Una versión anterior hacía lo contrario y se publicó en blanco.
 */
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

export const CON_MOVIMIENTO = "(prefers-reduced-motion: no-preference)";

export { gsap, useGSAP, ScrollTrigger, SplitText };
