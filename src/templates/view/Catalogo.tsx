import { NOMBRE_TIPO, type FiltroEstado, type TipoPlantilla } from '@templates/model/plantillas.model';
import { plantillasService } from '@templates/service/plantillas.service';
import { useCatalogoViewModel } from '@templates/viewmodel/useCatalogoViewModel';
import { NuevaPlantilla } from '@templates/view/NuevaPlantilla';
import { formato } from '@shared/service/formato.service';
import { IcoArchivar, IcoBuscar, IcoCopiar, IcoDescargar, IcoMas, IcoPapelera, IcoRestaurar } from '@shared/view/Iconos';

export function Catalogo() {
  const vm = useCatalogoViewModel();
  return (
    <div className="lista-posts catalogo">
      <div className="lista-cab">
        <div>
          <h2>Tus plantillas</h2>
          <p className="muted">Cada página usa una plantilla. Cámbiala aquí y todas las páginas que la usan se actualizan.</p>
        </div>
        <button type="button" className="btn prim" onClick={() => vm.setCreando(true)} disabled={!vm.esquema}><IcoMas tam={16} />Nueva plantilla</button>
      </div>
      <div className="lista-filtros">
        <div className="segmentado" role="group" aria-label="Estado">
          {(['activas', 'archivadas', 'todas'] as FiltroEstado[]).map((e) => (
            <button key={e} type="button" aria-pressed={vm.estado === e} onClick={() => vm.setEstado(e)}>{e[0].toUpperCase() + e.slice(1)}</button>
          ))}
        </div>
        <div className="segmentado" role="group" aria-label="Tipo">
          {(['todas', 'articulo', 'landing'] as (TipoPlantilla | 'todas')[]).map((t) => (
            <button key={t} type="button" aria-pressed={vm.tipo === t} onClick={() => vm.setTipo(t)}>{t === 'todas' ? 'Blog y landing' : NOMBRE_TIPO[t]}</button>
          ))}
        </div>
        <label className="buscador">
          <IcoBuscar tam={16} />
          <input className="entrada" placeholder="Buscar plantilla…" value={vm.buscar} onChange={(e) => vm.setBuscar(e.target.value)} aria-label="Buscar plantilla" />
        </label>
      </div>
      {!vm.cargando && vm.lista.length === 0 ? (
        <div className="tarjeta vacio"><h3>No hay plantillas {vm.estado === 'archivadas' ? 'archivadas' : 'que coincidan'}</h3></div>
      ) : (
        <div className="tarjetas-plantilla">
          {vm.lista.map((p) => (
            <article key={p.id} className={`tarjeta plantilla-card ${p.archivada ? 'archivada' : ''}`}>
              <button type="button" className="miniatura" onClick={() => vm.abrir(p)} aria-label={`Editar ${p.nombre}`}>
                <iframe src={`/lienzo/plantillas/${p.id}`} title="" tabIndex={-1} aria-hidden="true" loading="lazy" />
              </button>
              <div className="plantilla-info">
                <div className="plantilla-titulo">
                  <h3><a href={`#plantillas/${p.id}`}>{p.nombre}</a></h3>
                  <span className={`chip tipo-${p.tipo}`}>{NOMBRE_TIPO[p.tipo]}</span>
                </div>
                <p className="muted">{p.descripcion || 'Sin descripción'}</p>
                <div className="contadores">
                  <span data-tooltip="Ajustes en la capa 1 (sitio)">C1 <b>{p.ajustes.sitio}</b></span>
                  <span data-tooltip="Ajustes en la capa 2 (tipos o secciones)">C2 <b>{p.ajustes.tipos}</b></span>
                  <span data-tooltip="Ajustes en la capa 3 (bloques)">C3 <b>{p.ajustes.bloques}</b></span>
                  <span>{p.documentos} {p.documentos === 1 ? 'página' : 'páginas'}</span>
                  {p.archivada && <span className="chip oculta">Archivada</span>}
                </div>
                <small className="muted">Editada {formato.relativo(p.actualizada)}</small>
              </div>
              <div className="plantilla-acciones">
                <button type="button" className="btn chico prim" onClick={() => vm.abrir(p)}>Editar</button>
                <button type="button" className="btn fantasma icono chico" onClick={() => vm.duplicar(p)} data-tooltip="Duplicar" aria-label="Duplicar"><IcoCopiar tam={15} /></button>
                <button type="button" className="btn fantasma icono chico" onClick={() => vm.archivar(p)} data-tooltip={p.archivada ? 'Volver a activar' : 'Archivar'} aria-label={p.archivada ? 'Desarchivar' : 'Archivar'}>
                  {p.archivada ? <IcoRestaurar tam={15} /> : <IcoArchivar tam={15} />}
                </button>
                <a className="btn fantasma icono chico" href={plantillasService.urlExportar(p.id, 'json')} download data-tooltip="Exportar JSON" aria-label="Exportar JSON"><IcoDescargar tam={15} /></a>
                <a className="btn fantasma chico" href={plantillasService.urlExportar(p.id, 'css')} download data-tooltip="Exportar CSS">CSS</a>
                <button type="button" className="btn fantasma icono chico peligro" onClick={() => vm.borrar(p)} disabled={p.documentos > 0}
                  data-tooltip={p.documentos > 0 ? 'No se puede borrar: hay páginas que la usan' : 'Borrar'} aria-label="Borrar"><IcoPapelera tam={15} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      {vm.creando && vm.esquema && <NuevaPlantilla esquema={vm.esquema} plantillas={vm.todas} onCrear={vm.crear} onCerrar={() => vm.setCreando(false)} />}
    </div>
  );
}
