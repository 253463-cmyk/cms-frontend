import { useEffect, useState } from 'react';
import type { Documento } from '@editor/model/editor.model';
import { editorService } from '@editor/service/editor.service';
import { useApp } from '@core/viewmodel/AppContexto';

/** Portada del modo Landing: elegir qué parte de la landing editar. */
export function useLandingInicioViewModel() {
  const app = useApp();
  const [doc, setDoc] = useState<Documento | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    editorService.landing()
      .then((r) => (r ? editorService.obtener(r.id) : null))
      .then((d) => { if (d) setDoc(d); else setError('Todavía no existe el documento de la landing.'); })
      .catch((e: Error) => setError(e.message));
  }, []);

  const datos = (doc?.contenido?.datos ?? {}) as Record<string, { visible?: boolean; titulo?: string } | undefined>;
  const visible = (clave: string) => datos[clave]?.visible !== false;
  const abrir = (seccion?: string) => doc && app.ir('editor', `landing/${doc.id}${seccion ? `/${seccion}` : ''}`);

  return { doc, error, visible, abrir, sitioUrl: app.sitioUrl };
}
