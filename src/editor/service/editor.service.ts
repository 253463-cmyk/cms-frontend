import type { Documento, DocumentoResumen, FiltroLista, ListaDocumentos, PlantillaBreve, TipoArticulo } from '@editor/model/editor.model';
import { apiService } from '@shared/service/api.service';

const D = '/api/documentos';

export const editorService = {
  async listarPosts(filtro: FiltroLista, buscar: string): Promise<DocumentoResumen[]> {
    if (filtro === 'papelera') {
      const docs = await apiService.get<DocumentoResumen[]>(`${D}/papelera`);
      return docs.filter((d) => d.tipo === 'post');
    }
    const q = new URLSearchParams({ tipo: 'post', estado: filtro, buscar, limite: '100' });
    return (await apiService.get<ListaDocumentos>(`${D}?${q}`)).documentos;
  },
  async landing(): Promise<DocumentoResumen | null> {
    const r = await apiService.get<ListaDocumentos>(`${D}?tipo=landing&limite=1`);
    return r.documentos[0] ?? null;
  },
  /** Perfil del blog: foto, cuatrimestre, proyectos, trayectoria y sobre mí (un solo documento). */
  async perfil(): Promise<Documento | null> {
    const r = await apiService.get<ListaDocumentos>(`${D}?tipo=perfil&limite=1`);
    return r.documentos[0] ? apiService.get<Documento>(`${D}/${r.documentos[0].id}`) : null;
  },
  lienzoPerfil: (id: number, pagina: string, version: number) => `/lienzo/documentos/${id}?pagina=${pagina}&v=${version}`,
  obtener: (id: number) => apiService.get<Documento>(`${D}/${id}`),
  crear: (datos: { titulo: string; tipo_articulo: TipoArticulo; plantilla_id: number | null }) =>
    apiService.post<Documento>(D, { ...datos, tipo: 'post' }),
  guardar: (id: number, cambios: Record<string, unknown>) => apiService.patch<Documento>(`${D}/${id}`, cambios),
  publicar: (id: number) => apiService.post<Documento>(`${D}/${id}/publicar`),
  despublicar: (id: number) => apiService.post<Documento>(`${D}/${id}/despublicar`),
  descartar: (id: number) => apiService.post<Documento>(`${D}/${id}/descartar`),
  duplicar: (id: number) => apiService.post<Documento>(`${D}/${id}/duplicar`),
  aPapelera: (id: number) => apiService.borrar<null>(`${D}/${id}`),
  restaurar: (id: number) => apiService.post<Documento>(`${D}/${id}/restaurar`),
  borrarParaSiempre: (id: number) => apiService.borrar<null>(`${D}/${id}?permanente=true`),
  plantillas: (tipo: 'articulo' | 'landing') => apiService.get<PlantillaBreve[]>(`/api/plantillas?tipo=${tipo}`),
  subirImagen: (f: File) => apiService.subirImagen(f),
  urlPublica(sitioUrl: string, d: Pick<DocumentoResumen, 'tipo' | 'slug'>) {
    if (d.tipo === 'landing') return `${sitioUrl}/`;
    return d.tipo === 'perfil' ? `${sitioUrl}/blog` : `${sitioUrl}/blog/${d.slug}`;
  },
};
