import { useEffect, useState } from 'react';

/** Muestra el texto de cualquier elemento con data-tooltip al pasar el cursor o al enfocarlo con teclado. */
export function CapaTooltips() {
  const [t, setT] = useState<{ texto: string; x: number; y: number } | null>(null);
  useEffect(() => {
    let temporizador = 0;
    const mostrar = (e: Event) => {
      const el = (e.target as HTMLElement | null)?.closest?.('[data-tooltip]') as HTMLElement | null;
      window.clearTimeout(temporizador);
      if (!el) { setT(null); return; }
      temporizador = window.setTimeout(() => {
        const r = el.getBoundingClientRect();
        const texto = el.getAttribute('data-tooltip') ?? '';
        const x = Math.min(window.innerWidth - 270, Math.max(8, r.left + r.width / 2 - 120));
        const y = r.bottom + 8 > window.innerHeight - 50 ? r.top - 40 : r.bottom + 8;
        setT({ texto, x, y });
      }, 350);
    };
    const ocultar = () => { window.clearTimeout(temporizador); setT(null); };
    document.addEventListener('mouseover', mostrar);
    document.addEventListener('focusin', mostrar);
    document.addEventListener('mousedown', ocultar);
    document.addEventListener('scroll', ocultar, true);
    return () => {
      document.removeEventListener('mouseover', mostrar);
      document.removeEventListener('focusin', mostrar);
      document.removeEventListener('mousedown', ocultar);
      document.removeEventListener('scroll', ocultar, true);
    };
  }, []);
  if (!t) return null;
  return <div className="tooltip" role="tooltip" style={{ left: t.x, top: t.y }}>{t.texto}</div>;
}
