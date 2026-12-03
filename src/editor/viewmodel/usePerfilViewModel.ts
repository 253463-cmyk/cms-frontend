import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '@core/viewmodel/AppContexto';
import type { Documento, EstadoGuardado } from '@editor/model/editor.model';
import { normalizarPerfil, type PaginaBlog, type PerfilDatos } from '@editor/model/perfil.model';
import { editorService } from '@editor/service/editor.service';

const ESPERA_AUTOGUARDADO = 700;

/**
 * Perfil del blog (foto, cuatrimestre, proyectos, trayectoria y sobre mí).
 * Cada cambio se autoguarda como borrador; la vista previa se recarga después de guardar
 * y nada llega al blog hasta presionar "Publicar".
 */
export function usePerfilViewModel(paginaInicial: PaginaBlog) {
  const app = useApp();
  const [doc, setDoc] = useState<Documento | null>(null);
  const [datos, setDatos] = useState<PerfilDatos | null>(null);
  const [error, setError] = useState('');
  const [guardado, setGuardado] = useState<EstadoGuardado>('guardado');
  const [version, setVersion] = useState(0);
  const [pagina, setPagina] = useState<PaginaBlog>(paginaInicial);
  const [subiendo, setSubiendo] = useState(false);
  const temporizador = useRef<number | undefined>(undefined);
  const pendiente = useRef<PerfilDatos | null>(null);
  const docRef = useRef<Documento | null>(null);
  docRef.current = doc;
  const appRef = useRef(app);
  appRef.current = app;

  useEffect(() => { setPagina(paginaInicial); }, [paginaInicial]);

  useEffect(() => {
    editorService.perfil()
      .then((d) => {
        if (!d) { setError('Todavía no existe el perfil del blog.'); return; }
        setDoc(d);
        setDatos(normalizarPerfil(d.contenido.datos as Partial<PerfilDatos>));
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const guardarYa = useCallback(async () => {
    window.clearTimeout(temporizador.current);
    const d = docRef.current;
    const nuevos = pendiente.current;
    if (!d || !nuevos) return docRef.current;
    pendiente.current = null;
    setGuardado('guardando');
    try {
      const r = await editorService.guardar(d.id, { contenido: { datos: nuevos } });
      setDoc(r);
      setGuardado(pendiente.current ? 'pendiente' : 'guardado');
      setVersion((v) => v + 1);
      return r;
    } catch (e) {
      pendiente.current = pendiente.current ?? nuevos;
      setGuardado('error');
      appRef.current.avisar((e as Error).message, { error: true });
      return null;
    }
  }, []);

  /** Cambia los datos con una función (así nunca se pisa un cambio con otro). */
  const editar = useCallback((cambio: (d: PerfilDatos) => PerfilDatos) => {
    setDatos((actual) => {
      if (!actual) return actual;
      const nuevos = cambio(actual);
      pendiente.current = nuevos;
      return nuevos;
    });
    setGuardado('pendiente');
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => { void guardarYa(); }, ESPERA_AUTOGUARDADO);
  }, [guardarYa]);

  // Ctrl+S guarda al momento; al salir se guarda lo pendiente.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); void guardarYa(); }
    };
    window.addEventListener('keydown', tecla);
    return () => { window.removeEventListener('keydown', tecla); void guardarYa(); };
  }, [guardarYa]);

  // Los enlaces de la vista previa cambian la página que se muestra.
  useEffect(() => {
    const msg = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.tipo === 'cms-perfil-ir') setPagina(e.data.pagina as PaginaBlog);
    };
    window.addEventListener('message', msg);
    return () => window.removeEventListener('message', msg);
  }, []);

  const publicar = async () => {
    const d = (await guardarYa()) ?? docRef.current;
    if (!d) return;
    try {
      setDoc(await editorService.publicar(d.id));
      app.avisar('¡Tu blog está actualizado!', { accion: { texto: 'Verlo', href: `${app.sitioUrl}/blog` } });
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  const descartar = async () => {
    const d = docRef.current;
    if (!d || !(await app.confirmar('¿Regresar el perfil a lo que está publicado? Se pierden los cambios sin publicar.', 'Descartar cambios', true))) return;
    window.clearTimeout(temporizador.current);
    pendiente.current = null;
    try {
      const r = await editorService.descartar(d.id);
      setDoc(r);
      setDatos(normalizarPerfil(r.contenido.datos as Partial<PerfilDatos>));
      setGuardado('guardado');
      setVersion((v) => v + 1);
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  /** Sube una imagen y devuelve su dirección (o null si falló). */
  const subirImagen = async (archivo: File): Promise<string | null> => {
    setSubiendo(true);
    try { return await editorService.subirImagen(archivo); } catch (e) {
      app.avisar((e as Error).message, { error: true });
      return null;
    } finally { setSubiendo(false); }
  };

  return {
    doc, datos, error, guardado, editar, guardarYa, publicar, descartar, subirImagen, subiendo,
    pagina, setPagina, sitioUrl: app.sitioUrl,
    lienzo: doc ? editorService.lienzoPerfil(doc.id, pagina, version) : '',
  };
}
