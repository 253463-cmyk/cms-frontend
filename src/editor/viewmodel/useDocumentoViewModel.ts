import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  contarPalabras, type Documento, type EstadoGuardado, type Lienzo, type Metadatos, type PlantillaBreve,
  type PuenteEditor, type Vista,
} from '@editor/model/editor.model';
import { editorService } from '@editor/service/editor.service';
import { useApp } from '@core/viewmodel/AppContexto';
import { preferencias } from '@core/service/preferencias.service';

declare global {
  interface Window { editorCMS?: PuenteEditor }
}

export type Pestana = 'inicio' | 'insertar' | 'diseno' | 'vista';

const ESPERA_AUTOGUARDADO = 1200;

function metaDe(d: Documento): Metadatos {
  return {
    slug: d.slug, etiquetas: d.etiquetas, portada: d.portada_url ?? '',
    tipo_articulo: d.tipo_articulo ?? '', plantilla_id: d.plantilla_id,
  };
}

/**
 * Editor tipo Word sobre la página real.
 * La página se dibuja en un iframe (/lienzo/documentos/:id) con las mismas plantillas que el sitio;
 * este ViewModel la controla con window.lienzo y recibe sus avisos por window.editorCMS.
 */
export function useDocumentoViewModel(id: number, seccionInicial?: string) {
  const app = useApp();
  const marco = useRef<HTMLIFrameElement>(null);
  const selectorArchivo = useRef<HTMLInputElement>(null);
  const [doc, setDoc] = useState<Documento | null>(null);
  const [meta, setMeta] = useState<Metadatos | null>(null);
  const [plantillas, setPlantillas] = useState<PlantillaBreve[]>([]);
  const [guardado, setGuardado] = useState<EstadoGuardado>('guardado');
  const [guardadoEn, setGuardadoEn] = useState<string | null>(null);
  const [formatos, setFormatos] = useState<Record<string, unknown>>({});
  const [listo, setListo] = useState(false);
  const [palabras, setPalabras] = useState(0);
  const [secciones, setSecciones] = useState<{ clave: string; visible: boolean }[]>([]);
  const [vista, setVista] = useState<Vista>('escritorio');
  const [zoom, setZoom] = useState(() => preferencias.leer('editor.zoom', 100));
  const [inspector, setInspector] = useState(() => preferencias.leer('editor.inspector', true));
  const [pestana, setPestana] = useState<Pestana>('inicio');
  const [error, setError] = useState('');
  const [recarga, setRecarga] = useState(0);
  const [publicando, setPublicando] = useState(false);

  const sucio = useRef(false);
  const temporizador = useRef(0);
  const enCurso = useRef<Promise<unknown> | null>(null);
  const metaRef = useRef<Metadatos | null>(null);
  const docRef = useRef<Documento | null>(null);
  const alElegirImagen = useRef<((url: string) => void) | null>(null);

  const lienzo = (): Lienzo | undefined => {
    try { return (marco.current?.contentWindow as (Window & { lienzo?: Lienzo }) | null)?.lienzo; } catch { return undefined; }
  };

  // ---------- carga ----------
  useEffect(() => {
    let vivo = true;
    setListo(false);
    editorService.obtener(id).then((d) => {
      if (!vivo) return;
      setDoc(d); docRef.current = d;
      const m = metaDe(d); setMeta(m); metaRef.current = m;
      setGuardadoEn(d.actualizado);
      return editorService.plantillas(d.tipo === 'landing' ? 'landing' : 'articulo');
    }).then((ps) => { if (vivo && ps) setPlantillas(ps); })
      .catch((e: Error) => vivo && setError(e.message));
    return () => { vivo = false; };
  }, [id]);

  useEffect(() => preferencias.guardar('editor.zoom', zoom), [zoom]);
  useEffect(() => preferencias.guardar('editor.inspector', inspector), [inspector]);

  const actualizarContador = useCallback(() => {
    const l = lienzo();
    if (!l) return;
    if (l.tipo === 'post') {
      const d = l.datos() as { titulo?: string; resumen?: string; contenido?: { delta?: { ops?: { insert?: unknown }[] } } };
      setPalabras(contarPalabras(d.contenido?.delta?.ops, d.titulo ?? '', d.resumen ?? ''));
    } else if (l.secciones) {
      setSecciones(l.secciones());
    }
  }, []);

  // ---------- guardar ----------
  const guardar = useCallback(async (): Promise<boolean> => {
    window.clearTimeout(temporizador.current);
    if (!sucio.current) { if (enCurso.current) await enCurso.current; return true; }
    const l = lienzo();
    const d = docRef.current;
    if (!l || !d) return false;
    // Los datos se toman de inmediato, aunque haya otro guardado en curso (o la página se esté cerrando).
    const cuerpo: Record<string, unknown> = { ...l.datos() };
    const m = metaRef.current;
    if (d.tipo === 'post' && m) {
      Object.assign(cuerpo, { etiquetas: m.etiquetas, portada: m.portada, tipo_articulo: m.tipo_articulo });
      if (m.slug.trim()) cuerpo.slug = m.slug.trim();
    }
    sucio.current = false;
    if (enCurso.current) await enCurso.current.catch(() => undefined);
    setGuardado('guardando');
    const p = editorService.guardar(d.id, cuerpo);
    enCurso.current = p;
    try {
      const r = await p;
      docRef.current = r;
      setDoc(r);
      setGuardadoEn(r.actualizado);
      if (metaRef.current && r.slug !== metaRef.current.slug && d.tipo === 'post') {
        metaRef.current = { ...metaRef.current, slug: r.slug };
        setMeta(metaRef.current);
      }
      setGuardado(sucio.current ? 'pendiente' : 'guardado');
      return true;
    } catch (e) {
      sucio.current = true;
      setGuardado('error');
      app.avisar(`No se pudo guardar: ${(e as Error).message}`, { error: true });
      return false;
    } finally {
      if (enCurso.current === p) enCurso.current = null;
    }
  }, [app]);

  const marcarCambio = useCallback(() => {
    sucio.current = true;
    setGuardado('pendiente');
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => { void guardar(); }, ESPERA_AUTOGUARDADO);
    actualizarContador();
  }, [guardar, actualizarContador]);

  // Al salir del documento se guarda lo pendiente (antes de que desaparezca el iframe).
  useLayoutEffect(() => () => { if (sucio.current) void guardar(); }, [guardar]);

  useEffect(() => {
    const antes = (e: BeforeUnloadEvent) => { if (sucio.current) { void guardar(); e.preventDefault(); } };
    window.addEventListener('beforeunload', antes);
    return () => window.removeEventListener('beforeunload', antes);
  }, [guardar]);

  // ---------- publicar y versiones ----------
  const publicar = useCallback(async () => {
    const d = docRef.current;
    if (!d || publicando) return;
    setPublicando(true);
    try {
      if (!(await guardar())) return;
      const r = await editorService.publicar(d.id);
      docRef.current = r; setDoc(r);
      app.avisar(d.tipo === 'landing' ? '¡Tu landing está publicada!' : '¡Entrada publicada en tu blog!', {
        accion: { texto: 'Verla', href: editorService.urlPublica(app.sitioUrl, r) },
      });
    } catch (e) {
      app.avisar((e as Error).message, { error: true });
    } finally {
      setPublicando(false);
    }
  }, [app, guardar, publicando]);

  const recargarLienzo = () => { setListo(false); setRecarga((n) => n + 1); };

  const descartar = async () => {
    const d = docRef.current;
    if (!d) return;
    if (!(await app.confirmar('Se perderán los cambios que no has publicado y volverá la versión que ve la gente. ¿Continuar?', 'Descartar cambios', true))) return;
    window.clearTimeout(temporizador.current);
    sucio.current = false;
    const r = await editorService.descartar(d.id);
    docRef.current = r; setDoc(r);
    const m = metaDe(r); metaRef.current = m; setMeta(m);
    setGuardado('guardado');
    recargarLienzo();
    app.avisar('Volviste a la versión publicada.');
  };

  const despublicar = async () => {
    const d = docRef.current;
    if (!d) return;
    if (!(await app.confirmar('La entrada dejará de verse en tu blog, pero no se borra: queda como borrador.', 'Despublicar'))) return;
    await guardar();
    const r = await editorService.despublicar(d.id);
    docRef.current = r; setDoc(r);
    app.avisar('Ya no está publicada. Sigue aquí como borrador.');
  };

  const aPapelera = async () => {
    const d = docRef.current;
    if (!d) return;
    await guardar();
    await editorService.aPapelera(d.id);
    app.ir('editor', 'blog');
    app.avisar(`"${d.titulo}" se movió a la papelera.`, {
      accion: { texto: 'Deshacer', alHacer: () => { editorService.restaurar(d.id).then(() => app.ir('editor', `blog/${d.id}`)); } },
    });
  };

  // ---------- metadatos (panel derecho) ----------
  const cambiarMeta = (parcial: Partial<Metadatos>) => {
    if (!metaRef.current) return;
    metaRef.current = { ...metaRef.current, ...parcial };
    setMeta(metaRef.current);
    if (parcial.etiquetas) lienzo()?.etiquetas?.(parcial.etiquetas);
    if (parcial.portada !== undefined) lienzo()?.ponerPortada?.(parcial.portada);
    marcarCambio();
  };

  /** Plantilla y tipo de artículo cambian el CSS de la página: se guardan y se vuelve a dibujar el lienzo. */
  const cambiarDiseno = async (parcial: { plantilla_id?: number; tipo_articulo?: Metadatos['tipo_articulo'] }) => {
    const d = docRef.current;
    if (!d || !metaRef.current) return;
    await guardar();
    try {
      const r = await editorService.guardar(d.id, parcial);
      docRef.current = r; setDoc(r);
      metaRef.current = { ...metaRef.current, ...parcial };
      setMeta(metaRef.current);
      setGuardadoEn(r.actualizado);
      recargarLienzo();
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  // ---------- imágenes ----------
  const pedirImagen = useCallback((listoCb: (url: string) => void) => {
    alElegirImagen.current = listoCb;
    selectorArchivo.current?.click();
  }, []);

  const archivoElegido = async (f: File | undefined) => {
    if (!f || !alElegirImagen.current) return;
    if (!f.type.startsWith('image/')) { app.avisar('Elige un archivo de imagen (JPG, PNG, WebP o GIF).', { error: true }); return; }
    app.avisar('Subiendo imagen…');
    try {
      const url = await editorService.subirImagen(f);
      alElegirImagen.current(url);
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
    alElegirImagen.current = null;
  };

  // ---------- comandos de la cinta ----------
  const cmd = {
    deshacer: () => lienzo()?.deshacer(),
    rehacer: () => lienzo()?.rehacer(),
    formato: (f: string) => lienzo()?.alternarFormato?.(f),
    bloque: (b: string) => lienzo()?.bloque?.(b),
    lista: (l: 'bullet' | 'ordered') => lienzo()?.lista?.(l),
    enlace: async () => {
      const actual = typeof formatos.link === 'string' ? formatos.link : 'https://';
      const url = await app.preguntar('Dirección del enlace', actual, 'Déjalo vacío para quitar el enlace.');
      if (url === null) return;
      lienzo()?.enlace?.(url && !/^(https?:|mailto:|\/|#)/i.test(url) ? `https://${url}` : url);
    },
    imagen: () => pedirImagen((url) => lienzo()?.insertarImagen?.(url)),
    separador: () => lienzo()?.insertarSeparador?.(),
    portada: () => pedirImagen((url) => cambiarMeta({ portada: url })),
    seccion: (clave: string) => lienzo()?.irASeccion?.(clave),
    visibilidad: (clave: string, visible: boolean) => {
      lienzo()?.visibilidad?.(clave, visible);
      setSecciones((xs) => xs.map((s) => (s.clave === clave ? { ...s, visible } : s)));
    },
  };

  // ---------- atajos (dentro y fuera del lienzo) ----------
  const tecla = (e: KeyboardEvent, desdeLienzo: boolean): boolean => {
    const ctrl = e.ctrlKey || e.metaKey;
    const esPost = docRef.current?.tipo === 'post';
    const hacer = (f: () => void) => { e.preventDefault(); f(); return true; };
    if (ctrl && !e.altKey && e.code === 'KeyS') return hacer(() => { sucio.current = true; void guardar(); });
    if (ctrl && !e.altKey && e.code === 'KeyK' && esPost) return hacer(() => { void cmd.enlace(); });
    if (e.altKey && !ctrl) {
      const accion: Record<string, () => void> = {
        KeyP: () => { void publicar(); },
        KeyI: () => setInspector((v: boolean) => !v),
        ...(esPost ? {
          Digit0: () => cmd.bloque('parrafo'), Digit2: () => cmd.bloque('subtitulo'), Digit3: () => cmd.bloque('subsubtitulo'),
          KeyQ: () => cmd.bloque('cita'), KeyM: cmd.imagen,
        } : {}),
      };
      if (accion[e.code]) return hacer(accion[e.code]);
    }
    // En la landing, deshacer/rehacer los maneja el lienzo (Quill ya lo hace en los posts).
    if (ctrl && desdeLienzo && !esPost) {
      if (e.code === 'KeyZ' && !e.shiftKey) return hacer(cmd.deshacer);
      if (e.code === 'KeyY' || (e.code === 'KeyZ' && e.shiftKey)) return hacer(cmd.rehacer);
    }
    return false;
  };
  const teclaRef = useRef(tecla);
  teclaRef.current = tecla;

  useEffect(() => {
    const fuera = (e: KeyboardEvent) => { teclaRef.current(e, false); };
    document.addEventListener('keydown', fuera);
    return () => document.removeEventListener('keydown', fuera);
  }, []);

  // ---------- puente con el lienzo ----------
  const marcarRef = useRef(marcarCambio);
  marcarRef.current = marcarCambio;
  const pedirRef = useRef(pedirImagen);
  pedirRef.current = pedirImagen;
  useEffect(() => {
    window.editorCMS = {
      cambio: () => marcarRef.current(),
      formatos: (f) => setFormatos(f),
      tecla: (e) => teclaRef.current(e, true),
      pedirImagen: (cb) => pedirRef.current(cb),
      aviso: (texto, op) => app.avisar(texto, op),
      listo: () => {
        setListo(true);
        const l = lienzo();
        if (!l) return;
        if (l.tipo === 'post') {
          const d = l.datos() as { titulo?: string; resumen?: string; contenido?: { delta?: { ops?: { insert?: unknown }[] } } };
          setPalabras(contarPalabras(d.contenido?.delta?.ops, d.titulo ?? '', d.resumen ?? ''));
          l.enfocar();
        } else {
          setSecciones(l.secciones?.() ?? []);
          if (seccionInicial) window.setTimeout(() => l.irASeccion?.(seccionInicial), 150);
        }
      },
    };
    return () => { delete window.editorCMS; };
  }, [app, seccionInicial]);

  const urlLienzo = `/lienzo/documentos/${id}?r=${recarga}`;
  const urlPublica = doc ? editorService.urlPublica(app.sitioUrl, doc) : '';
  const plantilla = plantillas.find((p) => p.id === meta?.plantilla_id) ?? null;

  return {
    doc, meta, plantillas, plantilla, guardado, guardadoEn, formatos, listo, palabras, secciones, vista, setVista, zoom, setZoom,
    inspector, setInspector, pestana, setPestana, error, publicando, marco, selectorArchivo, urlLienzo, urlPublica,
    guardar: () => { sucio.current = true; return guardar(); }, publicar, descartar, despublicar, aPapelera,
    cambiarMeta, cambiarDiseno, archivoElegido, cmd, irA: app.ir,
  };
}
