import type { FiltroSitio, Panel, Periodo } from '@dashboard/model/dashboard.model';
import { apiService } from '@shared/service/api.service';

export const dashboardService = {
  panel(periodo: Periodo, sitio: FiltroSitio) {
    return apiService.get<Panel>(`/api/metricas/panel?periodo=${periodo}&sitio=${sitio}`);
  },
  descargar(nombre: string, contenido: string, tipo = 'text/csv;charset=utf-8') {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
