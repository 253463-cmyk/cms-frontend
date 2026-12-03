import { useCallback, useEffect, useRef, useState } from 'react';
import { conRegla, type Esquema, type Nodo, type Plantilla, type Reglas, type Valor } from '@templates/model/plantillas.model';
import { plantillasService } from '@templates/service/plantillas.service';
import { useApp } from '@core/viewmodel/AppContexto';

interface Muestra {
  aplicar: (clase: string, css: string) => void;
  resaltar: (bloque: string) => void;
  irA: (selector: string) => void;
}

declare global {
  interface Window { plantillaCMS?: { seleccionarBloque: (b: string) => void; muestraLista: () => void } }
}

interface Borrador { nombre: string; descripcion: string; reglas: Reglas; bloques: string[] }

/** Editor de una plantilla: árbol de 3 capas, propiedades con su herencia y vista previa en vivo. */
export function useEditorPlantillaViewModel(id: number) {
  const app = useApp();
  const marco = useRef<HTMLIFrameElement>(null);
  const [esquema, setEsquema] = useState<Esquema | null>(null);
  const [plantilla, setPlantilla] = useState<Plantilla | null>(null);
  const [b, setB] = useState<Borrador | null>(null);
  const [nodo, setNodo] = useState<Nodo>({ capa: 1 });
  const [previa, setPrevia] = useState<string | null>(null); // tipo de artículo / sección que se previsualiza
  const [pestana, setPestana] = useState<'vista' | 'arbol'>('vista');
  const [sucio, setSucio] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [lista, setLista] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([plantillasService.esquema(), plantillasService.obtener(id)])
      .then(([e, p]) => {
        setEsquema(e); setPlantilla(p);
        setB({ nombre: p.nombre, descripcion: p.descripcion, reglas: p.reglas, bloques: p.bloques });
      })
      .catch((e: Error) => setError(e.message));
  }, [id]);

  const def = esquema && plantilla ? esquema.tipos[plantilla.tipo] : null;
  const muestra = (): Muestra | undefined => {
    try { return (marco.current?.contentWindow as (Window & { muestra?: Muestra }) | null)?.muestra; } catch { return undefined; }
  };

  // ---------- vista previa en vivo ----------
  const aplicar = useCallback(async () => {
    if (!plantilla || !b) return;
    const m = muestra();
    if (!m) return;
    try {
      const css = await plantillasService.vistaPrevia(plantilla.tipo, b.reglas, b.bloques, `.${plantilla.clase_css}`);
      const clase = plantilla.clase_css + (plantilla.tipo === 'articulo' && previa ? ` tipo-${previa}` : '');
      m.aplicar(clase, css);
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  }, [plantilla, b, previa, app]);

  useEffect(() => {
    if (!lista) return;
    const t = window.setTimeout(() => { void aplicar(); }, 180);
    return () => window.clearTimeout(t);
  }, [aplicar, lista]);

  const elegir = useCallback((n: Nodo) => {
    setNodo(n);
    const m = muestra();
    if (n.capa === 2) {
      setPrevia(n.elem);
      const sel = def?.capa2.elementos[n.elem]?.selector;
      if (sel) m?.irA(sel);
    }
    if (n.capa === 3) m?.resaltar(n.bloque);
  }, [def]);

  useEffect(() => {
    window.plantillaCMS = {
      seleccionarBloque: (bloque) => { setNodo({ capa: 3, bloque }); setPestana('vista'); },
      muestraLista: () => setLista(true),
    };
    return () => { delete window.plantillaCMS; };
  }, []);

  // ---------- cambios ----------
  const cambiar = (clave: string, valor: Valor | null) => {
    setB((x) => x && { ...x, reglas: conRegla(x.reglas, nodo, clave, valor) });
    setSucio(true);
  };
  const cambiarDatos = (d: Partial<Pick<Borrador, 'nombre' | 'descripcion'>>) => { setB((x) => x && { ...x, ...d }); setSucio(true); };
  const alternarBloque = (bloque: string) => {
    setB((x) => x && { ...x, bloques: x.bloques.includes(bloque) ? x.bloques.filter((k) => k !== bloque) : [...x.bloques, bloque] });
    setSucio(true);
  };
  /** Quita todo lo propio del nivel elegido (vuelve a heredar). */
  const limpiarNivel = () => {
    if (!b || !def || !plantilla) return;
    const r: Reglas = { sitio: { ...b.reglas.sitio }, tipos: { ...b.reglas.tipos }, bloques: { ...b.reglas.bloques } };
    if (nodo.capa === 1) r.sitio = { ...def.capa1.tokens, ...(def.presets[plantilla.preset]?.tokens ?? {}) };
    if (nodo.capa === 2) delete r.tipos[nodo.elem];
    if (nodo.capa === 3) delete r.bloques[nodo.bloque];
    setB({ ...b, reglas: r });
    setSucio(true);
  };

  const guardar = useCallback(async () => {
    if (!b || !plantilla || guardando) return;
    if (!b.nombre.trim()) { app.avisar('La plantilla necesita un nombre.', { error: true }); return; }
    setGuardando(true);
    try {
      const p = await plantillasService.guardar(plantilla.id, { nombre: b.nombre.trim(), descripcion: b.descripcion, reglas: b.reglas, bloques: b.bloques });
      setPlantilla(p);
      setB({ nombre: p.nombre, descripcion: p.descripcion, reglas: p.reglas, bloques: p.bloques });
      setSucio(false);
      app.avisar(p.documentos ? `Plantilla guardada. Se aplica a ${p.documentos} ${p.documentos === 1 ? 'página' : 'páginas'} (lo publicado se actualiza al momento).` : 'Plantilla guardada.');
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
    finally { setGuardando(false); }
  }, [b, plantilla, guardando, app]);

  const restablecer = async () => {
    if (!plantilla) return;
    if (!(await app.confirmar(`Se quitarán todos tus ajustes y la plantilla volverá al estilo "${def?.presets[plantilla.preset]?.nombre ?? plantilla.preset}". ¿Continuar?`, 'Restablecer', true))) return;
    const p = await plantillasService.restablecer(plantilla.id);
    setPlantilla(p);
    setB({ nombre: p.nombre, descripcion: p.descripcion, reglas: p.reglas, bloques: p.bloques });
    setSucio(false);
    app.avisar('Plantilla restablecida.');
  };

  const volver = async () => {
    if (sucio && !(await app.confirmar('Tienes cambios sin guardar en esta plantilla. ¿Salir sin guardarlos?', 'Salir sin guardar', true))) return;
    app.ir('plantillas');
  };

  const guardarRef = useRef(guardar);
  guardarRef.current = guardar;
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); void guardarRef.current(); }
    };
    document.addEventListener('keydown', tecla);
    const antes = (e: BeforeUnloadEvent) => { if (sucio) e.preventDefault(); };
    window.addEventListener('beforeunload', antes);
    return () => { document.removeEventListener('keydown', tecla); window.removeEventListener('beforeunload', antes); };
  }, [sucio]);

  return {
    esquema, def, plantilla, b, nodo, elegir, previa, setPrevia, pestana, setPestana, sucio, guardando, error, marco,
    cambiar, cambiarDatos, alternarBloque, limpiarNivel, guardar, restablecer, volver,
    urlMuestra: `/lienzo/plantillas/${id}`,
  };
}
