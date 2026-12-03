import { useCallback, useEffect, useRef, useState } from 'react';
import { moduloDeHash, type Modulo, type Tema } from '@core/model/app.model';
import { preferencias } from '@core/service/preferencias.service';
import type { Confirmacion, PeticionTexto, Toast } from '@shared/model/shared.model';

function hashActual() {
  return window.location.hash.replace(/^#\/?/, '');
}

/** Estado del armazón: módulo activo (por #hash), tema, menú, avisos y diálogos. */
export function useCoreViewModel() {
  const [hash, setHash] = useState(hashActual);
  const [tema, setTema] = useState<Tema>(() => preferencias.leer<Tema>('tema',
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'));
  const [menuCerrado, setMenuCerrado] = useState(() => preferencias.leer('menuCerrado', false));
  const [avisos, setAvisos] = useState<Toast[]>([]);
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);
  const [peticion, setPeticion] = useState<PeticionTexto | null>(null);
  const [ayuda, setAyuda] = useState(false);
  const contador = useRef(0);

  useEffect(() => {
    const cambio = () => setHash(hashActual());
    window.addEventListener('hashchange', cambio);
    return () => window.removeEventListener('hashchange', cambio);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = tema === 'oscuro' ? 'dark' : 'light';
    preferencias.guardar('tema', tema);
  }, [tema]);

  useEffect(() => preferencias.guardar('menuCerrado', menuCerrado), [menuCerrado]);

  const modulo: Modulo = moduloDeHash(hash);
  const subruta = hash.split('/').slice(1).join('/');

  const ir = useCallback((m: Modulo, sub?: string) => {
    window.location.hash = sub ? `${m}/${sub}` : m;
  }, []);

  const quitarAviso = useCallback((id: string) => setAvisos((a) => a.filter((t) => t.id !== id)), []);

  const avisar = useCallback((texto: string, op: Omit<Toast, 'id' | 'texto'> = {}) => {
    const id = `t${++contador.current}`;
    setAvisos((a) => [...a.slice(-3), { id, texto, ...op }]);
    window.setTimeout(() => quitarAviso(id), op.accion ? 7000 : op.error ? 6000 : 3200);
  }, [quitarAviso]);

  const confirmar = useCallback((texto: string, boton = 'Aceptar', peligro = false) =>
    new Promise<boolean>((resolve) => {
      setConfirmacion({ texto, boton, peligro, resolver: (ok) => { setConfirmacion(null); resolve(ok); } });
    }), []);

  const preguntar = useCallback((titulo: string, valor = '', ayudaTexto?: string) =>
    new Promise<string | null>((resolve) => {
      setPeticion({ titulo, valor, ayuda: ayudaTexto, resolver: (v) => { setPeticion(null); resolve(v); } });
    }), []);

  // Atajos globales: G y luego D/E/P, Alt+B, Alt+T, ?
  useEffect(() => {
    let esperandoG = 0;
    const escribiendo = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && e.code === 'KeyB') { e.preventDefault(); setMenuCerrado((v) => !v); return; }
      if (e.altKey && !e.ctrlKey && e.code === 'KeyT') { e.preventDefault(); setTema((t) => (t === 'oscuro' ? 'claro' : 'oscuro')); return; }
      if (escribiendo(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '?') { e.preventDefault(); setAyuda((v) => !v); return; }
      if (e.key === 'Escape') { setAyuda(false); return; }
      const k = e.key.toLowerCase();
      if (k === 'g') { esperandoG = Date.now(); return; }
      if (Date.now() - esperandoG < 1200) {
        const destino = ({ d: 'dashboard', e: 'editor', p: 'plantillas' } as Record<string, Modulo>)[k];
        if (destino) { e.preventDefault(); ir(destino); }
        esperandoG = 0;
      }
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [ir]);

  return {
    modulo, subruta, ir, tema, alternarTema: () => setTema((t) => (t === 'oscuro' ? 'claro' : 'oscuro')),
    menuCerrado, alternarMenu: () => setMenuCerrado((v) => !v),
    avisos, avisar, quitarAviso, confirmacion, confirmar, peticion, preguntar, ayuda, setAyuda,
  };
}
