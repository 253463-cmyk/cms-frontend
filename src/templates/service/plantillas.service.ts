import type { Esquema, FiltroEstado, Plantilla, Reglas, TipoPlantilla } from '@templates/model/plantillas.model';
import { apiService } from '@shared/service/api.service';

const P = '/api/plantillas';
let esquema: Promise<Esquema> | null = null;

export const plantillasService = {
  esquema(): Promise<Esquema> {
    esquema ??= apiService.get<Esquema>(`${P}/esquema`).catch((e) => { esquema = null; throw e; });
    return esquema;
  },
  listar: (estado: FiltroEstado) => apiService.get<Plantilla[]>(`${P}?estado=${estado}`),
  obtener: (id: number) => apiService.get<Plantilla>(`${P}/${id}`),
  crear: (d: { nombre: string; tipo: TipoPlantilla; preset: string; descripcion: string; basada_en?: number | null }) => apiService.post<Plantilla>(P, d),
  duplicar: (id: number) => apiService.post<Plantilla>(`${P}/${id}/duplicar`),
  guardar: (id: number, d: Partial<{ nombre: string; descripcion: string; reglas: Reglas; bloques: string[]; archivada: boolean }>) =>
    apiService.patch<Plantilla>(`${P}/${id}`, d),
  restablecer: (id: number) => apiService.post<Plantilla>(`${P}/${id}/restablecer`),
  borrar: (id: number) => apiService.borrar<null>(`${P}/${id}`),
  urlExportar: (id: number, formato: 'json' | 'css') => `${P}/${id}/exportar?formato=${formato}`,
  vistaPrevia: (tipo: TipoPlantilla, reglas: Reglas, bloques: string[], alcance: string) =>
    apiService.pedir<string>('POST', `${P}/vista-previa.css`, { tipo, reglas, bloques, alcance }),
};
