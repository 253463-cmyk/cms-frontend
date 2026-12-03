import { useCallback, useEffect, useState } from 'react';
import type { DocumentoResumen, FiltroLista, PlantillaBreve, TipoArticulo } from '@editor/model/editor.model';
import { editorService } from '@editor/service/editor.service';
import { useApp } from '@core/viewmodel/AppContexto';

/** Lista de entradas del blog: filtros, búsqueda, crear, duplicar y papelera (con deshacer). */
export function useListaViewModel() {
  const app = useApp();
  const [filtro, setFiltro] = useState<FiltroLista>('todos');
  const [buscar, setBuscar] = useState('');
  const [docs, setDocs] = useState<DocumentoResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [plantillas, setPlantillas] = useState<PlantillaBreve[]>([]);
  const [creando, setCreando] = useState(false);

  const cargar = useCallback(() => {
    setCargando(true);
    editorService.listarPosts(filtro, buscar)
      .then(setDocs)
      .catch((e: Error) => app.avisar(e.message, { error: true }))
      .finally(() => setCargando(false));
  }, [filtro, buscar, app]);

  useEffect(() => {
    const t = window.setTimeout(cargar, buscar ? 250 : 0);
    return () => window.clearTimeout(t);
  }, [cargar, buscar]);

  useEffect(() => {
    editorService.plantillas('articulo').then((ps) => setPlantillas(ps.filter((p) => !p.archivada))).catch(() => undefined);
  }, []);

  const abrir = (id: number) => app.ir('editor', `blog/${id}`);

  const crear = async (titulo: string, tipo_articulo: TipoArticulo, plantilla_id: number | null) => {
    try {
      const d = await editorService.crear({ titulo, tipo_articulo, plantilla_id });
      setCreando(false);
      abrir(d.id);
    } catch (e) {
      app.avisar((e as Error).message, { error: true });
    }
  };

  const duplicar = async (d: DocumentoResumen) => {
    try {
      const copia = await editorService.duplicar(d.id);
      app.avisar(`Se creó "${copia.titulo}" como borrador.`, { accion: { texto: 'Abrir', alHacer: () => abrir(copia.id) } });
      cargar();
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  const aPapelera = async (d: DocumentoResumen) => {
    try {
      await editorService.aPapelera(d.id);
      setDocs((xs) => xs.filter((x) => x.id !== d.id));
      app.avisar(`"${d.titulo}" se movió a la papelera.`, {
        accion: { texto: 'Deshacer', alHacer: () => { editorService.restaurar(d.id).then(cargar); } },
      });
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  const restaurar = async (d: DocumentoResumen) => {
    await editorService.restaurar(d.id);
    app.avisar(`"${d.titulo}" volvió a tus entradas como borrador.`, { accion: { texto: 'Abrir', alHacer: () => abrir(d.id) } });
    cargar();
  };

  const borrarParaSiempre = async (d: DocumentoResumen) => {
    if (!(await app.confirmar(`¿Borrar "${d.titulo}" para siempre? Esto no se puede deshacer.`, 'Borrar para siempre', true))) return;
    await editorService.borrarParaSiempre(d.id);
    app.avisar('Entrada borrada definitivamente.');
    cargar();
  };

  return {
    filtro, setFiltro, buscar, setBuscar, docs, cargando, plantillas, creando, setCreando,
    abrir, crear, duplicar, aPapelera, restaurar, borrarParaSiempre, sitioUrl: app.sitioUrl,
  };
}
