import { NOMBRE_ESTADO, TIPOS_ARTICULO, type FiltroLista } from '@editor/model/editor.model';
import { useListaViewModel } from '@editor/viewmodel/useListaViewModel';
import { NuevoPost } from '@editor/view/NuevoPost';
import { formato } from '@shared/service/formato.service';
import { IcoBuscar, IcoCopiar, IcoExterno, IcoMas, IcoPapelera, IcoRestaurar } from '@shared/view/Iconos';

const FILTROS: { id: FiltroLista; nombre: string }[] = [
  { id: 'todos', nombre: 'Todas' }, { id: 'borradores', nombre: 'Borradores' },
  { id: 'publicados', nombre: 'Publicadas' }, { id: 'papelera', nombre: 'Papelera' },
];
const nombreTipo = (t: string | null) => TIPOS_ARTICULO.find((x) => x.id === t)?.nombre ?? 'Sin tipo';

export function ListaPosts() {
  const vm = useListaViewModel();
  const papelera = vm.filtro === 'papelera';
  return (
    <div className="lista-posts">
      <div className="lista-cab">
        <div>
          <h2>Entradas del blog</h2>
          <p className="muted">Elige una entrada para abrirla en el editor, o crea una nueva.</p>
        </div>
        <button type="button" className="btn prim" onClick={() => vm.setCreando(true)}><IcoMas tam={16} />Nueva entrada</button>
      </div>
      <div className="lista-filtros">
        <div className="segmentado" role="group" aria-label="Filtrar entradas">
          {FILTROS.map((f) => <button key={f.id} type="button" aria-pressed={vm.filtro === f.id} onClick={() => vm.setFiltro(f.id)}>{f.nombre}</button>)}
        </div>
        {!papelera && (
          <label className="buscador">
            <IcoBuscar tam={16} />
            <input className="entrada" placeholder="Buscar por título, resumen o etiqueta…" value={vm.buscar} onChange={(e) => vm.setBuscar(e.target.value)} aria-label="Buscar entradas" />
          </label>
        )}
      </div>
      <section className="tarjeta tabla-wrap">
        {!vm.cargando && vm.docs.length === 0 ? (
          <div className="vacio">
            <h3>{papelera ? 'La papelera está vacía' : vm.buscar ? 'No hay entradas que coincidan' : 'Aún no hay entradas aquí'}</h3>
            {!papelera && <button type="button" className="btn prim" onClick={() => vm.setCreando(true)}><IcoMas tam={16} />Escribir la primera</button>}
          </div>
        ) : (
          <table className="tabla tabla-docs">
            <thead><tr><th>Título</th><th>Tipo</th><th>Estado</th><th>{papelera ? 'Creada' : 'Última edición'}</th><th className="num">Acciones</th></tr></thead>
            <tbody>
              {vm.docs.map((d) => (
                <tr key={d.id} className={papelera ? '' : 'clic'} onClick={papelera ? undefined : () => vm.abrir(d.id)}>
                  <td>
                    <div className="doc-celda">
                      {papelera ? <b>{d.titulo || 'Sin título'}</b> : (
                        <a href={`#editor/blog/${d.id}`} onClick={(e) => e.stopPropagation()}><b>{d.titulo || 'Sin título'}</b></a>
                      )}
                      <small className="muted">{d.contexto || 'Sin cuatrimestre'} · {d.etiquetas.slice(0, 3).join(', ') || 'sin etiquetas'}</small>
                    </div>
                  </td>
                  <td><span className={`tipo-art t-${d.tipo_articulo ?? 'ninguno'}`}>{nombreTipo(d.tipo_articulo)}</span></td>
                  <td><span className={`pill ${d.estado}`}>{NOMBRE_ESTADO[d.estado]}</span></td>
                  <td className="muted">{formato.relativo(d.actualizado)}</td>
                  <td className="num" onClick={(e) => e.stopPropagation()}>
                    <div className="acciones">
                      {papelera ? (
                        <>
                          <button type="button" className="btn chico" onClick={() => vm.restaurar(d)}><IcoRestaurar tam={14} />Restaurar</button>
                          <button type="button" className="btn chico peligro" onClick={() => vm.borrarParaSiempre(d)}>Borrar para siempre</button>
                        </>
                      ) : (
                        <>
                          {d.estado !== 'borrador' && (
                            <a className="btn fantasma icono chico" href={`${vm.sitioUrl}/blog/${d.slug}`} target="_blank" rel="noopener noreferrer"
                              data-tooltip="Ver publicada" aria-label="Ver publicada"><IcoExterno tam={15} /></a>
                          )}
                          <button type="button" className="btn fantasma icono chico" onClick={() => vm.duplicar(d)} data-tooltip="Duplicar" aria-label="Duplicar"><IcoCopiar tam={15} /></button>
                          <button type="button" className="btn fantasma icono chico" onClick={() => vm.aPapelera(d)} data-tooltip="Mover a la papelera" aria-label="Mover a la papelera"><IcoPapelera tam={15} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {vm.creando && <NuevoPost plantillas={vm.plantillas} onCrear={vm.crear} onCerrar={() => vm.setCreando(false)} />}
    </div>
  );
}
