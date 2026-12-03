import {
  cuantos, GRUPOS_PROPIEDADES, NOMBRE_TIPO, resolverBloque, resolverCapa2, resolverToken, tokensPreset, type Nodo,
} from '@templates/model/plantillas.model';
import { useEditorPlantillaViewModel } from '@templates/viewmodel/useEditorPlantillaViewModel';
import { ArbolCascada } from '@templates/view/ArbolCascada';
import { Control } from '@templates/view/Control';
import { IcoArbol, IcoCapas, IcoCheck, IcoOjo, IcoPanel, IcoRestaurar, IcoVolver } from '@shared/view/Iconos';

const igual = (a: Nodo, b: Nodo) => a.capa === b.capa && (a.capa === 1 || (a.capa === 2 && b.capa === 2 && a.elem === b.elem) || (a.capa === 3 && b.capa === 3 && a.bloque === b.bloque));

export function EditorPlantilla({ id, onMenu }: { id: number; onMenu: () => void }) {
  const vm = useEditorPlantillaViewModel(id);
  const { esquema, def, plantilla: p, b, nodo } = vm;

  if (vm.error) return <div className="contenido"><div className="alerta">{vm.error} <a href="#plantillas">Volver</a></div></div>;

  const contador = (n: Nodo) => (def && b && p ? cuantos(b.reglas, n, def, p.preset) : 0);
  const nombreNodo = !def ? '' : nodo.capa === 1 ? def.capa1.nombre : nodo.capa === 2 ? def.capa2.elementos[nodo.elem]?.nombre : def.capa3.bloques[nodo.bloque]?.nombre;

  return (
    <>
      <header className="barra-sup">
        <button type="button" className="btn fantasma icono" onClick={onMenu} data-tooltip="Mostrar u ocultar menú (Alt+B)" aria-label="Menú"><IcoPanel /></button>
        <h1><span className="icono-mod"><IcoCapas tam={17} /></span>Plantillas</h1>
        <button type="button" className="btn chico" onClick={() => { void vm.volver(); }}><IcoVolver tam={15} />Todas</button>
        <span className="separa" />
        <b className="nombre-plantilla">{b?.nombre ?? 'Cargando…'}</b>
        {p && <span className={`chip tipo-${p.tipo}`}>{NOMBRE_TIPO[p.tipo]}</span>}
        {p && <span className="muted" style={{ fontSize: 12.5 }}>{p.documentos} {p.documentos === 1 ? 'página la usa' : 'páginas la usan'}</span>}
        <div className="derecha">
          <span className={`guardado ${vm.sucio ? 'g-pendiente' : ''}`}>{vm.sucio ? 'Cambios sin guardar' : 'Todo guardado'}</span>
          <button type="button" className="btn" onClick={() => { void vm.restablecer(); }} disabled={!p}><IcoRestaurar tam={15} />Restablecer</button>
          <button type="button" className="btn prim" onClick={() => { void vm.guardar(); }} disabled={!vm.sucio || vm.guardando} data-tooltip="Guardar (Ctrl+S)">
            <IcoCheck tam={16} />{vm.guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </header>

      {!def || !b || !p || !esquema ? <div className="contenido muted">Cargando plantilla…</div> : (
        <div className="tpl-editor">
          {/* Capas */}
          <nav className="capas" aria-label="Capas de la plantilla">
            <div className="capas-cab"><b>Niveles de estilo</b><small className="muted">Cascada en 3 capas</small></div>
            <button type="button" className={`capa-1 ${igual(nodo, { capa: 1 }) ? 'activa' : ''}`} onClick={() => vm.elegir({ capa: 1 })}>
              <span className="num">1</span><span><b>{def.capa1.nombre}</b><small>Colores y letras de todo el {def.sitio}</small></span>
              {contador({ capa: 1 }) > 0 && <em>{contador({ capa: 1 })}</em>}
            </button>
            <div className="capa-grupo">
              <div className="capa-titulo"><span className="num">2</span><span><b>{def.capa2.nombre}</b><small>Cambia solo lo que lo hace distinto</small></span></div>
              {Object.entries(def.capa2.elementos).map(([k, e]) => {
                const n: Nodo = { capa: 2, elem: k };
                return (
                  <button key={k} type="button" className={igual(nodo, n) ? 'activa' : ''} onClick={() => vm.elegir(n)} data-tooltip={e.descripcion}>
                    <span className="sangria">{e.nombre}</span>{contador(n) > 0 && <em>{contador(n)}</em>}
                  </button>
                );
              })}
            </div>
            <div className="capa-grupo">
              <div className="capa-titulo"><span className="num">3</span><span><b>{def.capa3.nombre}</b><small>Clic en la vista previa para elegir uno</small></span></div>
              {Object.entries(def.capa3.bloques).map(([k, bq]) => {
                const n: Nodo = { capa: 3, bloque: k };
                const activo = bq.fijo || b.bloques.includes(k);
                return (
                  <button key={k} type="button" className={`${igual(nodo, n) ? 'activa' : ''} ${activo ? '' : 'apagado'}`} onClick={() => vm.elegir(n)}>
                    <span className="sangria">{bq.nombre}</span>{contador(n) > 0 && <em>{contador(n)}</em>}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Propiedades */}
          <section className="props" aria-label="Propiedades">
            <div className="props-cab">
              <span className={`nivel n${nodo.capa}`}>Capa {nodo.capa}</span>
              <h2>{nombreNodo}</h2>
              {contador(nodo) > 0 && <button type="button" className="btn chico" onClick={vm.limpiarNivel}>Quitar los {contador(nodo)} ajustes</button>}
            </div>

            {nodo.capa === 1 && (
              <>
                <div className="tarjeta props-tarjeta">
                  <h3>Identidad</h3>
                  <div className="campo"><label htmlFor="t-nombre">Nombre</label><input id="t-nombre" className="entrada" value={b.nombre} maxLength={80} onChange={(e) => vm.cambiarDatos({ nombre: e.target.value })} /></div>
                  <div className="campo"><label htmlFor="t-desc">Descripción</label><input id="t-desc" className="entrada" value={b.descripcion} maxLength={200} onChange={(e) => vm.cambiarDatos({ descripcion: e.target.value })} /></div>
                  <p className="muted chica">Estilo base: <b>{def.presets[p.preset]?.nombre ?? p.preset}</b>. “Quitar ajuste” vuelve a su valor.</p>
                </div>
                <div className="tarjeta props-tarjeta">
                  <h3>Paleta, tipografía y medidas</h3>
                  <p className="muted chica">Todo lo demás hereda de aquí.</p>
                  <div className="props-grid">
                    {Object.keys(def.capa1.tokens).map((k) => (
                      <Control key={k} clave={k} def={esquema.tokens[k]} r={resolverToken(def, b.reglas, p.preset, k)} fuentes={esquema.fuentes}
                        textoReset="Volver al valor del estilo base" onCambiar={(v) => vm.cambiar(k, v)}
                        onReset={() => vm.cambiar(k, tokensPreset(def, p.preset)[k])} />
                    ))}
                  </div>
                </div>
              </>
            )}

            {nodo.capa === 2 && (
              <div className="tarjeta props-tarjeta">
                <p className="muted chica">{def.capa2.elementos[nodo.elem]?.descripcion ?? 'Lo que no cambies aquí se hereda de la capa 1.'}</p>
                <div className="props-grid">
                  {def.capa2.tokens.map((k) => (
                    <Control key={k} clave={k} def={esquema.tokens[k] ?? esquema.propiedades[k]} r={resolverCapa2(b.reglas, nodo.elem, k)} fuentes={esquema.fuentes}
                      textoReset="Volver a heredar de la capa 1" onCambiar={(v) => vm.cambiar(k, v)} onReset={() => vm.cambiar(k, null)} />
                  ))}
                </div>
              </div>
            )}

            {nodo.capa === 3 && (() => {
              const bq = def.capa3.bloques[nodo.bloque];
              const activo = bq.fijo || b.bloques.includes(nodo.bloque);
              return (
                <>
                  {!bq.fijo && (
                    <div className="tarjeta props-tarjeta fila-interruptor">
                      <div><b>Usar este bloque</b><p className="muted chica">{activo ? 'Se muestra en las páginas con esta plantilla.' : 'Oculto en las páginas con esta plantilla.'}</p></div>
                      <label className="interruptor"><input type="checkbox" checked={activo} onChange={() => vm.alternarBloque(nodo.bloque)} aria-label="Usar este bloque" /><span /></label>
                    </div>
                  )}
                  {GRUPOS_PROPIEDADES.map((g) => (
                    <div key={g.nombre} className="tarjeta props-tarjeta">
                      <h3>{g.nombre}</h3>
                      <div className="props-grid">
                        {g.props.filter((k) => esquema.propiedades[k]).map((k) => (
                          <Control key={k} clave={k} def={esquema.propiedades[k]} r={resolverBloque(def, b.reglas, nodo.bloque, k, vm.previa)} fuentes={esquema.fuentes}
                            textoReset="Volver a heredar" onCambiar={(v) => vm.cambiar(k, v)} onReset={() => vm.cambiar(k, null)} />
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              );
            })()}
          </section>

          {/* Vista previa */}
          <section className="previa" aria-label="Vista previa">
            <div className="previa-cab">
              <div className="migas">
                <button type="button" onClick={() => vm.elegir({ capa: 1 })}>1. {def.sitio === 'blog' ? 'Blog' : 'Landing'}</button>/
                <span>2. {vm.previa ? def.capa2.elementos[vm.previa]?.nombre : 'ninguno'}</span>/
                <span>3. {nodo.capa === 3 ? def.capa3.bloques[nodo.bloque]?.nombre : '—'}</span>
              </div>
              <div className="segmentado chico">
                <button type="button" aria-pressed={vm.pestana === 'vista'} onClick={() => vm.setPestana('vista')}><IcoOjo tam={14} /> Vista previa</button>
                <button type="button" aria-pressed={vm.pestana === 'arbol'} onClick={() => vm.setPestana('arbol')}><IcoArbol tam={14} /> Árbol de cascada</button>
              </div>
            </div>
            {p.tipo === 'articulo' && (
              <div className="ver-como">
                <span className="muted">Ver como:</span>
                <div className="segmentado chico">
                  <button type="button" aria-pressed={vm.previa === null} onClick={() => vm.setPrevia(null)}>Sin tipo</button>
                  {Object.entries(def.capa2.elementos).map(([k, e]) => <button key={k} type="button" aria-pressed={vm.previa === k} onClick={() => vm.setPrevia(k)}>{e.nombre.split(' ')[0]}</button>)}
                </div>
              </div>
            )}
            <div className="previa-cuerpo" hidden={vm.pestana !== 'vista'}>
              <p className="muted chica centrado">Haz clic en cualquier parte de la página para editar ese bloque.</p>
              <div className="previa-hoja"><iframe ref={vm.marco} src={vm.urlMuestra} title="Vista previa de la plantilla" /></div>
            </div>
            {vm.pestana === 'arbol' && (
              <div className="previa-cuerpo">
                <ArbolCascada esquema={esquema} def={def} reglas={b.reglas} preset={p.preset} nodo={nodo} previa={vm.previa} onElegir={vm.elegir} />
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
