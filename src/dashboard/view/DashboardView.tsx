import type { ReactNode } from 'react';
import { colorSitio, PERIODOS, type FiltroSitio, type Resumen } from '@dashboard/model/dashboard.model';
import { useApp } from '@core/viewmodel/AppContexto';
import { useDashboardViewModel } from '@dashboard/viewmodel/useDashboardViewModel';
import { BarrasRetencion, LineaVisitas, Pastel } from '@dashboard/view/Graficas';
import { formato } from '@shared/service/formato.service';
import { IcoDashboard, IcoDescargar, IcoExterno, IcoOjo, IcoPanel, IcoPastel, IcoPersona, IcoReloj } from '@shared/view/Iconos';
import './dashboard.css';

function Cambio({ v, unidad = '%' }: { v: number | null; unidad?: string }) {
  if (v === null) return <span className="cambio neutro">sin dato previo</span>;
  const s = v > 0 ? '+' : v < 0 ? '−' : '±';
  return <span className={`cambio ${v > 0 ? 'sube' : v < 0 ? 'baja' : 'neutro'}`}>{s}{Math.abs(v)}{unidad === '%' ? '%' : ` ${unidad}`}</span>;
}

function Cuadro({ titulo, valor, icono, pie }: { titulo: string; valor: string; icono: ReactNode; pie: ReactNode }) {
  return (
    <div className="cuadro">
      <div className="cuadro-cab"><span>{titulo}</span>{icono}</div>
      <strong className="cuadro-num">{valor}</strong>
      <div className="cuadro-pie">{pie}</div>
    </div>
  );
}

function Cuadros({ r, totalGlobal, textoProporcion }: { r: Resumen; totalGlobal?: number; textoProporcion: string }) {
  return (
    <div className="cuadros">
      <Cuadro titulo="Número de visitas" valor={formato.numero(r.visitas)} icono={<IcoOjo tam={16} />}
        pie={<><Cambio v={r.cambio_visitas} /> vs. periodo anterior</>} />
      <Cuadro titulo="Visitantes únicos" valor={formato.numero(r.visitantes)} icono={<IcoPersona tam={16} />}
        pie={<><Cambio v={r.cambio_visitantes} /> lectores distintos</>} />
      <Cuadro titulo="Retención promedio" valor={formato.minutos(r.retencion)} icono={<IcoReloj tam={16} />}
        pie={<><Cambio v={r.cambio_retencion} unidad="min" /> por visitante</>} />
      <Cuadro titulo="Proporción" valor={`${r.proporcion}%`} icono={<IcoPastel tam={16} />}
        pie={<>{textoProporcion}{totalGlobal !== undefined && ` de ${formato.numero(totalGlobal)}`}</>} />
    </div>
  );
}

export function DashboardView({ onMenu }: { onMenu: () => void }) {
  const vm = useDashboardViewModel();
  const { sitioUrl } = useApp();
  const p = vm.panel;
  const totalTodos = p?.sitios.reduce((s, x) => s + x.visitas, 0) ?? 0;

  const barras = !p ? [] : vm.modoRetencion === 'sitio'
    ? vm.sitiosVisibles.map((s) => ({ id: s.id, nombre: s.nombre, detalle: s.dominio, valor: s.retencion, sitio: s.id }))
    : p.ranking.slice(0, 8).map((a) => ({ id: `${a.sitio}-${a.id}`, nombre: a.titulo, detalle: a.sitio_nombre, valor: a.retencion, sitio: a.sitio }));

  return (
    <>
      <header className="barra-sup">
        <button type="button" className="btn fantasma icono" onClick={onMenu} data-tooltip="Mostrar u ocultar menú (Alt+B)" aria-label="Menú"><IcoPanel /></button>
        <h1><span className="icono-mod"><IcoDashboard tam={17} /></span>Analytics</h1>
        <span className="separa" />
        <label className="muted" htmlFor="sitio-sel" style={{ fontSize: 13 }}>Sitio:</label>
        <select id="sitio-sel" className="entrada" style={{ width: 'auto' }} value={vm.sitio}
          onChange={(e) => vm.setSitio(e.target.value as FiltroSitio)}>
          <option value="todos">Todos los sitios (2)</option>
          <option value="landing">Landing profesional</option>
          <option value="blog">Blog académico</option>
        </select>
        <div className="derecha">
          <button type="button" className="btn prim" onClick={vm.exportar} disabled={!p}><IcoDescargar tam={16} />Exportar CSV</button>
        </div>
      </header>

      <div className="contenido">
        <div className="dash">
          <section className="tarjeta filtro-periodo">
            <span className="etiqueta">Periodo de tiempo</span>
            <div className="segmentado" role="group" aria-label="Periodo">
              {PERIODOS.map((x) => (
                <button key={x.id} type="button" aria-pressed={vm.periodo === x.id} onClick={() => vm.setPeriodo(x.id)}>{x.nombre}</button>
              ))}
            </div>
            <span className="muted resumen-filtro">
              Mostrando: <b>{vm.sitio === 'todos' ? 'Todos los sitios' : vm.sitiosVisibles[0]?.nombre}</b> · {vm.nombrePeriodo}
              {vm.cargando && ' · actualizando…'}
            </span>
          </section>

          {vm.error && <div className="alerta">{vm.error} <button className="btn chico" onClick={vm.cargar}>Reintentar</button></div>}

          {p && (
            <>
              <div className="fila-2">
                <section className="tarjeta">
                  <div className="tarjeta-cab">
                    <div><h2>Resumen global</h2><p>{vm.sitio === 'todos' ? 'Tus dos sitios juntos' : 'Sitio filtrado'} en el periodo</p></div>
                    <span className="chip info">{p.global.sitios} {p.global.sitios === 1 ? 'sitio' : 'sitios'}</span>
                  </div>
                  <div className="tarjeta-cuerpo">
                    <div className="chips-fila">
                      <span className="chip"><b>{formato.numero(p.global.visitas)}</b> visitas</span>
                      <span className="chip">{p.global.articulos} páginas con visitas</span>
                      <span className="chip">{vm.nombrePeriodo}</span>
                    </div>
                    <Cuadros r={p.global} textoProporcion={vm.sitio === 'todos' ? 'repartida entre 2 sitios' : 'del total'} totalGlobal={vm.sitio === 'todos' ? undefined : totalTodos} />
                  </div>
                </section>

                {vm.destacado && (
                  <section className="tarjeta">
                    <div className="tarjeta-cab">
                      <div>
                        <h2 className="con-punto"><span className="punto" style={{ background: colorSitio(vm.destacado.id) }} />Destacado: {vm.destacado.nombre}</h2>
                        <p>{vm.sitio === 'todos' ? 'El sitio con más visitas · clic en un sitio para filtrar' : 'Clic en "Todos" para volver a comparar'}</p>
                      </div>
                      <a className="chip" href={sitioUrl + vm.destacado.ruta} target="_blank" rel="noopener noreferrer">{vm.destacado.dominio} <IcoExterno tam={12} /></a>
                    </div>
                    <div className="tarjeta-cuerpo">
                      <div className="chips-fila">
                        <button type="button" className="chip boton" aria-pressed={vm.sitio === 'todos'} onClick={() => vm.setSitio('todos')}>Todos <span className="mono">{formato.numero(totalTodos)}</span></button>
                        {p.sitios.map((s) => (
                          <button key={s.id} type="button" className="chip boton" aria-pressed={vm.sitio === s.id} onClick={() => vm.setSitio(s.id)}>
                            <span className="punto" style={{ background: colorSitio(s.id) }} />{s.nombre} <span className="mono">{formato.numero(s.visitas)}</span>
                          </button>
                        ))}
                      </div>
                      <Cuadros r={vm.destacado} textoProporcion="de las visitas" totalGlobal={totalTodos} />
                    </div>
                  </section>
                )}
              </div>

              <section className="tarjeta">
                <div className="tarjeta-cab">
                  <div><h2>Visitas en el tiempo</h2><p>{p.dias === 1 ? 'Por hora, últimas 24 horas' : 'Por día'} · pasa el cursor para ver el detalle</p></div>
                </div>
                <div className="tarjeta-cuerpo"><LineaVisitas serie={p.serie} /></div>
              </section>

              <div className="fila-2 asimetrica">
                <section className="tarjeta">
                  <div className="tarjeta-cab">
                    <div><h2>Retención (minutos por visitante)</h2><p>Tiempo promedio que cada {vm.modoRetencion === 'sitio' ? 'sitio' : 'contenido'} retiene a quien lo visita</p></div>
                    <div className="segmentado" role="group" aria-label="Agrupar retención">
                      <button type="button" aria-pressed={vm.modoRetencion === 'sitio'} onClick={() => vm.setModoRetencion('sitio')}>Por sitio</button>
                      <button type="button" aria-pressed={vm.modoRetencion === 'articulo'} onClick={() => vm.setModoRetencion('articulo')}>Por contenido</button>
                    </div>
                  </div>
                  <div className="tarjeta-cuerpo"><BarrasRetencion barras={barras} /></div>
                </section>
                <section className="tarjeta">
                  <div className="tarjeta-cab">
                    <div><h2>Proporción de visitas</h2><p>Cómo se reparte el tráfico entre tu blog y tu landing</p></div>
                    <div className="segmentado" role="group" aria-label="Tipo de gráfica">
                      <button type="button" aria-pressed={vm.modoPastel === 'pastel'} onClick={() => vm.setModoPastel('pastel')}>Pastel</button>
                      <button type="button" aria-pressed={vm.modoPastel === 'dona'} onClick={() => vm.setModoPastel('dona')}>Dona</button>
                    </div>
                  </div>
                  <div className="tarjeta-cuerpo">
                    <Pastel dona={vm.modoPastel === 'dona'} datos={p.sitios.map((s) => ({ id: s.id, nombre: s.nombre, valor: s.visitas }))} />
                  </div>
                </section>
              </div>

              <section className="tarjeta">
                <div className="tarjeta-cab">
                  <div><h2>Ranking de contenidos más vistos</h2><p>{vm.nombrePeriodo} · {vm.ranking.length} mostrados de {p.ranking.length}</p></div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="entrada" style={{ width: 230 }} placeholder="Buscar contenido o categoría…" aria-label="Buscar en el ranking"
                      value={vm.busqueda} onChange={(e) => vm.setBusqueda(e.target.value)} />
                    <select className="entrada" style={{ width: 'auto' }} value={vm.top} onChange={(e) => vm.setTop(Number(e.target.value))} aria-label="Cuántos mostrar">
                      {[5, 10, 25, 50].map((n) => <option key={n} value={n}>Top {n}</option>)}
                    </select>
                  </div>
                </div>
                <div className="tarjeta-cuerpo tabla-wrap">
                  {vm.ranking.length === 0 ? (
                    <div className="vacio"><h3>Sin visitas todavía</h3><p>Cuando alguien abra tu blog o tu landing, aparecerá aquí.</p></div>
                  ) : (
                    <table className="tabla ranking">
                      <thead><tr><th>#</th><th>Contenido</th><th>Sitio</th><th>Visitas</th><th className="num">Retención</th><th className="num">Tendencia</th></tr></thead>
                      <tbody>
                        {vm.ranking.map((r, k) => {
                          const max = vm.ranking[0].visitas || 1;
                          return (
                            <tr key={`${r.sitio}-${r.id}`}>
                              <td><span className={`lugar l${k + 1}`}>{k + 1}</span></td>
                              <td>
                                <div className="contenido-celda">
                                  <a href={sitioUrl + r.ruta} target="_blank" rel="noopener noreferrer">{r.titulo}</a>
                                  <span className="chip mini">{r.categoria}</span>
                                </div>
                              </td>
                              <td><span className="con-punto"><span className="punto" style={{ background: colorSitio(r.sitio) }} />{r.sitio_nombre}</span></td>
                              <td style={{ minWidth: 150 }}>
                                <div className="barra-mini"><span className="mono">{formato.numero(r.visitas)}</span><span className="mono muted">{Math.round((r.visitas / max) * 100)}%</span></div>
                                <div className="pista-mini"><span style={{ width: `${(r.visitas / max) * 100}%`, background: colorSitio(r.sitio) }} /></div>
                              </td>
                              <td className="num">{formato.minutos(r.retencion)}</td>
                              <td className="num"><Cambio v={r.tendencia} /></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
