import { cuantos, mostrarValor, resolverBloque, type DefTipo, type Esquema, type Nodo, type Reglas } from '@templates/model/plantillas.model';

interface Props { esquema: Esquema; def: DefTipo; reglas: Reglas; preset: string; nodo: Nodo; previa: string | null; onElegir: (n: Nodo) => void }

const plural = (n: number) => `${n} ${n === 1 ? 'ajuste' : 'ajustes'}`;

/** Cómo se resuelve cada propiedad: sitio → tipo/sección → base del bloque → ajuste del bloque. */
export function ArbolCascada({ esquema, def, reglas, preset, nodo, previa, onElegir }: Props) {
  const bloque = nodo.capa === 3 ? nodo.bloque : 'parrafo' in def.capa3.bloques ? 'parrafo' : Object.keys(def.capa3.bloques)[0];
  const db = def.capa3.bloques[bloque];
  const props = Object.keys(esquema.propiedades).filter((p) =>
    db.base[p] !== undefined || db.hereda[p] !== undefined || reglas.bloques[bloque]?.[p] !== undefined);
  return (
    <div className="arbol">
      <ol className="arbol-nivel">
        <li>
          <button type="button" onClick={() => onElegir({ capa: 1 })}><b>1 · {def.capa1.nombre}</b><span>{plural(cuantos(reglas, { capa: 1 }, def, preset))}</span></button>
          <ol>
            {Object.entries(def.capa2.elementos).map(([k, e]) => (
              <li key={k}>
                <button type="button" className={previa === k ? 'actual' : ''} onClick={() => onElegir({ capa: 2, elem: k })}>
                  <b>2 · {e.nombre}</b><span>{plural(cuantos(reglas, { capa: 2, elem: k }, def, preset))}</span>
                </button>
              </li>
            ))}
          </ol>
          <ol>
            <li className="arbol-nota">3 · Cada bloque hereda del tipo/sección que se esté viendo</li>
            {Object.entries(def.capa3.bloques).map(([k, bq]) => (
              <li key={k}>
                <button type="button" className={k === bloque ? 'actual' : ''} onClick={() => onElegir({ capa: 3, bloque: k })}>
                  <b>{bq.nombre}</b><span>{plural(cuantos(reglas, { capa: 3, bloque: k }, def, preset))}</span>
                </button>
              </li>
            ))}
          </ol>
        </li>
      </ol>
      <div className="tabla-wrap">
        <p className="etiqueta" style={{ marginBottom: 8 }}>Resolución del bloque “{db.nombre}”{previa ? ` viendo “${def.capa2.elementos[previa]?.nombre}”` : ''}</p>
        <table className="tabla tabla-cascada">
          <thead><tr><th>Propiedad</th><th>Capa 1</th><th>Capa 2</th><th>Base</th><th>Capa 3</th><th>Resultado</th></tr></thead>
          <tbody>
            {props.map((p) => {
              const dp = esquema.propiedades[p];
              const token = db.hereda[p];
              const c1 = token ? reglas.sitio[token] : undefined;
              const c2 = token && previa ? reglas.tipos[previa]?.[token] : undefined;
              const r = resolverBloque(def, reglas, bloque, p, previa);
              const celda = (v: unknown, gana: boolean) => <td className={gana ? 'gana' : v === undefined ? 'nada' : 'pisado'}>{v === undefined ? '·' : mostrarValor(v as never, dp)}</td>;
              return (
                <tr key={p}>
                  <td>{dp.etiqueta}{token && <small className="muted"> ← {esquema.tokens[token]?.etiqueta ?? token}</small>}</td>
                  {celda(c1, r.origen === 'Capa 1 · Sitio')}
                  {celda(c2, r.origen.startsWith('Capa 2'))}
                  {celda(db.base[p], r.origen === 'Base del bloque')}
                  {celda(reglas.bloques[bloque]?.[p], r.propio)}
                  <td><b>{mostrarValor(r.valor, dp)}</b></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="muted chica" style={{ marginTop: 8 }}>Gana el valor más específico (de izquierda a derecha). Los tachados quedan ocultos por uno más específico.</p>
      </div>
    </div>
  );
}
