import { useCallback, useEffect, useMemo, useState } from 'react';
import { filtrarPlantillas, type Esquema, type FiltroEstado, type Plantilla, type TipoPlantilla } from '@templates/model/plantillas.model';
import { plantillasService } from '@templates/service/plantillas.service';
import { useApp } from '@core/viewmodel/AppContexto';

export function useCatalogoViewModel() {
  const app = useApp();
  const [estado, setEstado] = useState<FiltroEstado>('activas');
  const [tipo, setTipo] = useState<TipoPlantilla | 'todas'>('todas');
  const [buscar, setBuscar] = useState('');
  const [todas, setTodas] = useState<Plantilla[]>([]);
  const [esquema, setEsquema] = useState<Esquema | null>(null);
  const [cargando, setCargando] = useState(true);
  const [creando, setCreando] = useState(false);

  const cargar = useCallback(() => {
    setCargando(true);
    plantillasService.listar(estado).then(setTodas)
      .catch((e: Error) => app.avisar(e.message, { error: true }))
      .finally(() => setCargando(false));
  }, [estado, app]);

  useEffect(cargar, [cargar]);
  useEffect(() => { plantillasService.esquema().then(setEsquema).catch(() => undefined); }, []);

  const lista = useMemo(() => filtrarPlantillas(todas, tipo, buscar), [todas, tipo, buscar]);
  const abrir = (p: Plantilla) => app.ir('plantillas', String(p.id));

  const crear = async (d: { nombre: string; tipo: TipoPlantilla; preset: string; descripcion: string; basada_en: number | null }) => {
    try {
      const p = await plantillasService.crear(d);
      setCreando(false);
      app.avisar(`Plantilla "${p.nombre}" creada.`);
      abrir(p);
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  const duplicar = async (p: Plantilla) => {
    try {
      const c = await plantillasService.duplicar(p.id);
      app.avisar(`Se creó "${c.nombre}".`, { accion: { texto: 'Editar', alHacer: () => abrir(c) } });
      cargar();
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  const archivar = async (p: Plantilla) => {
    try {
      await plantillasService.guardar(p.id, { archivada: !p.archivada });
      app.avisar(p.archivada ? `"${p.nombre}" vuelve a estar activa.` : `"${p.nombre}" se archivó. Las páginas que la usan no cambian.`, {
        accion: { texto: 'Deshacer', alHacer: () => { plantillasService.guardar(p.id, { archivada: p.archivada }).then(cargar); } },
      });
      cargar();
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  const borrar = async (p: Plantilla) => {
    if (!(await app.confirmar(`¿Borrar la plantilla "${p.nombre}"? Esto no se puede deshacer.`, 'Borrar', true))) return;
    try {
      await plantillasService.borrar(p.id);
      app.avisar('Plantilla borrada.');
      cargar();
    } catch (e) { app.avisar((e as Error).message, { error: true }); }
  };

  return { estado, setEstado, tipo, setTipo, buscar, setBuscar, lista, todas, esquema, cargando, creando, setCreando, abrir, crear, duplicar, archivar, borrar };
}
