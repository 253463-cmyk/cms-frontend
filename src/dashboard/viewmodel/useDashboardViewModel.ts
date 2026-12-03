import { useCallback, useEffect, useMemo, useState } from 'react';
import { aCsv, filtrarRanking, PERIODOS, type FiltroSitio, type Panel, type Periodo } from '@dashboard/model/dashboard.model';
import { dashboardService } from '@dashboard/service/dashboard.service';
import { preferencias } from '@core/service/preferencias.service';

export function useDashboardViewModel() {
  const [periodo, setPeriodo] = useState<Periodo>(() => preferencias.leer('dash.periodo', '1w'));
  const [sitio, setSitio] = useState<FiltroSitio>('todos');
  const [panel, setPanel] = useState<Panel | null>(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [top, setTop] = useState(10);
  const [modoRetencion, setModoRetencion] = useState<'sitio' | 'articulo'>('sitio');
  const [modoPastel, setModoPastel] = useState<'pastel' | 'dona'>('dona');

  const cargar = useCallback(() => {
    setCargando(true);
    dashboardService.panel(periodo, sitio)
      .then((p) => { setPanel(p); setError(''); })
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, [periodo, sitio]);

  useEffect(() => { cargar(); preferencias.guardar('dash.periodo', periodo); }, [cargar, periodo]);

  const nombrePeriodo = PERIODOS.find((p) => p.id === periodo)?.largo ?? '';
  const sitiosVisibles = useMemo(() => panel?.sitios.filter((s) => sitio === 'todos' || s.id === sitio) ?? [], [panel, sitio]);
  // Destacado: el sitio filtrado o, con "todos", el de más visitas.
  const destacado = useMemo(() => {
    if (!panel) return null;
    if (sitio !== 'todos') return panel.sitios.find((s) => s.id === sitio) ?? null;
    return [...panel.sitios].sort((a, b) => b.visitas - a.visitas)[0] ?? null;
  }, [panel, sitio]);
  const ranking = useMemo(() => filtrarRanking(panel?.ranking ?? [], busqueda, top), [panel, busqueda, top]);

  const exportar = () => {
    if (!panel) return;
    dashboardService.descargar(`metricas-${sitio}-${periodo}.csv`, aCsv(panel));
  };

  return {
    periodo, setPeriodo, sitio, setSitio, panel, error, cargando, cargar, nombrePeriodo, sitiosVisibles, destacado,
    busqueda, setBusqueda, top, setTop, ranking, modoRetencion, setModoRetencion, modoPastel, setModoPastel, exportar,
  };
}
