import { NOMBRE_ESTADO } from '@editor/model/editor.model';
import {
  cambiar, marcarActual, marcarDestacado, mover, nuevaCompetencia, nuevaEtapa, nuevaHabilidad, nuevoDato,
  nuevoProyecto, PESTANAS_BLOG, quitar, type PaginaBlog, type PerfilDatos, type PestanaBlog,
} from '@editor/model/perfil.model';
import { usePerfilViewModel } from '@editor/viewmodel/usePerfilViewModel';
import { Comas, Elemento, Grupo, Imagen, Interruptor, Texto } from '@editor/view/PerfilCampos';
import { useTamano } from '@shared/viewmodel/useTamano';
import { IcoExterno, IcoMas } from '@shared/view/Iconos';

const TEXTO_GUARDADO = { guardado: 'Guardado', pendiente: 'Cambios sin guardar…', guardando: 'Guardando…', error: 'No se pudo guardar' };
const ANCHO_PAGINA = 1200;

type Editar = (cambio: (d: PerfilDatos) => PerfilDatos) => void;
type Subir = (f: File) => Promise<string | null>;

/** Edición del perfil del blog: formulario a la izquierda y el blog real a la derecha. */
export function PerfilEditor({ pestana }: { pestana: Exclude<PestanaBlog, 'entradas'> }) {
  const info = PESTANAS_BLOG.find((p) => p.id === pestana)!;
  const vm = usePerfilViewModel(info.pagina);
  const caja = useTamano<HTMLDivElement>();
  if (vm.error) return <div className="contenido"><div className="alerta">{vm.error}</div></div>;
  if (!vm.doc || !vm.datos) return <div className="contenido"><p className="muted">Cargando tu perfil…</p></div>;
  const d = vm.datos;
  const escala = caja.ancho ? Math.min(1, caja.ancho / ANCHO_PAGINA) : 0.6;

  return (
    <div className="perfil-editor">
      <div className="doc-barra">
        <div className="doc-titulo">
          <b>{info.nombre}</b>
          <span className={`pill ${vm.doc.estado}`}>{NOMBRE_ESTADO[vm.doc.estado]}</span>
          <span className={`guardado g-${vm.guardado}`} aria-live="polite">{TEXTO_GUARDADO[vm.guardado]}</span>
        </div>
        <div className="doc-acciones">
          <a className="btn" href={`${vm.sitioUrl}/blog`} target="_blank" rel="noopener noreferrer"><IcoExterno tam={15} />Ver publicado</a>
          {vm.doc.estado === 'cambios_sin_publicar' && <button type="button" className="btn" onClick={vm.descartar}>Descartar cambios</button>}
          <button type="button" className="btn prim" onClick={vm.publicar} disabled={vm.doc.estado === 'publicado' && vm.guardado === 'guardado'}
            data-tooltip="Los cambios se guardan solos; publicar los manda a tu blog">
            {vm.doc.estado === 'publicado' && vm.guardado === 'guardado' ? 'Publicado' : 'Publicar cambios'}
          </button>
        </div>
      </div>
      <div className="perfil-cuerpo">
        <div className="perfil-form">
          <p className="muted perfil-ayuda">{info.ayuda}. Se guarda solo; tu blog cambia cuando presionas <b>Publicar cambios</b>.</p>
          {pestana === 'perfil' && <FormFicha d={d} editar={vm.editar} subir={vm.subirImagen} subiendo={vm.subiendo} />}
          {pestana === 'proyectos' && <FormProyectos d={d} editar={vm.editar} subir={vm.subirImagen} subiendo={vm.subiendo} />}
          {pestana === 'trayectoria' && <FormTrayectoria d={d} editar={vm.editar} />}
          {pestana === 'sobre-mi' && <FormSobreMi d={d} editar={vm.editar} />}
        </div>
        <div className="perfil-previa">
          <div className="previa-cab">
            <span className="muted">Vista previa:</span>
            <div className="segmentado" role="group" aria-label="Página del blog">
              {([['inicio', 'Inicio'], ['proyectos', 'Proyectos'], ['sobre_mi', 'Sobre mí']] as [PaginaBlog, string][]).map(([id, n]) => (
                <button key={id} type="button" aria-pressed={vm.pagina === id} onClick={() => vm.setPagina(id)}>{n}</button>
              ))}
            </div>
          </div>
          <div className="perfil-previa-caja" ref={caja.ref}>
            <iframe title="Vista previa del blog" src={vm.lienzo}
              style={{ width: ANCHO_PAGINA, height: `${100 / escala}%`, transform: `scale(${escala})` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FormFicha({ d, editar, subir, subiendo }: { d: PerfilDatos; editar: Editar; subir: Subir; subiendo: boolean }) {
  const f = d.perfil;
  const set = (campo: keyof typeof f) => (v: string | null) => editar((x) => ({ ...x, perfil: { ...x.perfil, [campo]: v } }));
  return (
    <>
      <Grupo titulo="Foto de perfil" ayuda="Aparece en la ficha del inicio y en «Sobre mí».">
        <Imagen etiqueta="Foto" url={f.foto} onCambio={set('foto')} subir={subir} subiendo={subiendo} redonda />
      </Grupo>
      <Grupo titulo="Ficha académica">
        <Texto etiqueta="Cuatrimestre" valor={f.cuatrimestre} onCambio={set('cuatrimestre')} placeholder="4.º cuatrimestre"
          ayuda="Se muestra en la ficha, en la portada y en «Sobre mí»." />
        <div className="dos-col">
          <Texto etiqueta="Nombre" valor={f.nombre} onCambio={set('nombre')} />
          <Texto etiqueta="Año" valor={f.anio} onCambio={set('anio')} max={10} />
        </div>
        <Texto etiqueta="Carrera" valor={f.carrera} onCambio={set('carrera')} />
        <Texto etiqueta="Universidad" valor={f.universidad} onCambio={set('universidad')} />
      </Grupo>
      <Grupo titulo="Portada del blog">
        <Texto etiqueta="Frase principal" valor={f.titular} onCambio={set('titular')} largo max={160} />
        <Texto etiqueta="Parte resaltada (en color)" valor={f.acento} onCambio={set('acento')} max={80} />
        <Texto etiqueta="Presentación" valor={f.presentacion} onCambio={set('presentacion')} largo max={600} />
      </Grupo>
    </>
  );
}

function FormProyectos({ d, editar, subir, subiendo }: { d: PerfilDatos; editar: Editar; subir: Subir; subiendo: boolean }) {
  const lista = d.proyectos;
  const poner = (l: typeof lista) => editar((x) => ({ ...x, proyectos: l }));
  return (
    <Grupo titulo={`Proyectos (${lista.length})`} ayuda="El orden de aquí es el orden en tu blog."
      accion={<button type="button" className="btn chico prim" onClick={() => poner([...lista, nuevoProyecto()])}><IcoMas tam={14} />Agregar proyecto</button>}>
      {lista.length === 0 && <p className="vacio-form">Aún no hay proyectos. Agrega el primero.</p>}
      {lista.map((p, i) => {
        const set = (campo: keyof typeof p) => (v: unknown) => poner(cambiar(lista, i, { ...p, [campo]: v }));
        return (
          <Elemento key={i} n={i} total={lista.length} titulo={p.titulo} abierto={i === lista.length - 1}
            onSubir={() => poner(mover(lista, i, -1))} onBajar={() => poner(mover(lista, i, 1))} onQuitar={() => poner(quitar(lista, i))}>
            <Texto etiqueta="Nombre del proyecto" valor={p.titulo} onCambio={set('titulo')} max={100} />
            <Texto etiqueta="Cuatrimestre y tipo" valor={p.contexto} onCambio={set('contexto')} placeholder="3.er cuatrimestre · En equipo" />
            <Texto etiqueta="Descripción" valor={p.descripcion} onCambio={set('descripcion')} largo max={800} />
            <Texto etiqueta="Mi rol" valor={p.rol} onCambio={set('rol')} largo max={300} />
            <Texto etiqueta="Equipo" valor={p.equipo} onCambio={set('equipo')} placeholder="Brisa, Julian y yo." />
            <Comas key={p.tecnologias.join()} etiqueta="Tecnologías" valor={p.tecnologias} onCambio={set('tecnologias')} />
            <Imagen etiqueta="Imagen del proyecto" url={p.imagen} onCambio={set('imagen')} subir={subir} subiendo={subiendo} />
            <Texto etiqueta="Enlace (opcional)" valor={p.enlace} onCambio={set('enlace')} placeholder="/blog/mi-entrada o https://github.com/…" />
            <Interruptor etiqueta="Destacarlo en el inicio" valor={p.destacado} onCambio={() => poner(marcarDestacado(lista, i))} />
          </Elemento>
        );
      })}
    </Grupo>
  );
}

function FormTrayectoria({ d, editar }: { d: PerfilDatos; editar: Editar }) {
  const lista = d.trayectoria;
  const poner = (l: typeof lista) => editar((x) => ({ ...x, trayectoria: l }));
  return (
    <Grupo titulo={`Trayectoria (${lista.length})`} ayuda="Un cuadro por cuatrimestre. Marca el que estás cursando."
      accion={<button type="button" className="btn chico prim" onClick={() => poner([...lista, nuevaEtapa(lista.length + 1)])}><IcoMas tam={14} />Agregar cuatrimestre</button>}>
      {lista.map((t, i) => {
        const set = (campo: keyof typeof t) => (v: unknown) => poner(cambiar(lista, i, { ...t, [campo]: v }));
        return (
          <Elemento key={i} n={i} total={lista.length} titulo={`${t.cuatrimestre} ${t.etiqueta}`.trim()}
            onSubir={() => poner(mover(lista, i, -1))} onBajar={() => poner(mover(lista, i, 1))} onQuitar={() => poner(quitar(lista, i))}>
            <div className="dos-col">
              <Texto etiqueta="Cuatrimestre" valor={t.cuatrimestre} onCambio={set('cuatrimestre')} max={12} placeholder="5.º" />
              <Texto etiqueta="Etiqueta" valor={t.etiqueta} onCambio={set('etiqueta')} max={40} placeholder="Actual" />
            </div>
            <Texto etiqueta="Qué hiciste o qué aprendiste" valor={t.descripcion} onCambio={set('descripcion')} largo max={300} />
            <Interruptor etiqueta="Es mi cuatrimestre actual" valor={t.actual} onCambio={() => poner(marcarActual(lista, i))} />
          </Elemento>
        );
      })}
    </Grupo>
  );
}

function FormSobreMi({ d, editar }: { d: PerfilDatos; editar: Editar }) {
  const s = d.sobre_mi;
  const poner = <K extends keyof typeof s>(campo: K, v: (typeof s)[K]) => editar((x) => ({ ...x, sobre_mi: { ...x.sobre_mi, [campo]: v } }));
  return (
    <>
      <Grupo titulo="Información" ayuda="Cada párrafo es un bloque de texto. El primero se ve más grande."
        accion={<button type="button" className="btn chico" onClick={() => poner('parrafos', [...s.parrafos, ''])}><IcoMas tam={14} />Párrafo</button>}>
        {s.parrafos.map((p, i) => (
          <div key={i} className="fila-quitar">
            <Texto etiqueta={`Párrafo ${i + 1}`} valor={p} onCambio={(v) => poner('parrafos', cambiar(s.parrafos, i, v))} largo max={1000} />
            <button type="button" className="btn fantasma chico" onClick={() => poner('parrafos', quitar(s.parrafos, i))}>Quitar</button>
          </div>
        ))}
        <Texto etiqueta="Hacia dónde voy" valor={s.meta} onCambio={(v) => poner('meta', v)} largo max={600} />
      </Grupo>

      <Grupo titulo="Formación" ayuda="Pares de dato y valor (Carrera, Universidad, Materia favorita…). El cuatrimestre se agrega solo."
        accion={<button type="button" className="btn chico" onClick={() => poner('formacion', [...s.formacion, nuevoDato()])}><IcoMas tam={14} />Dato</button>}>
        {s.formacion.map((x, i) => (
          <div key={i} className="dos-col fila-quitar">
            <Texto etiqueta="Dato" valor={x.dato} onCambio={(v) => poner('formacion', cambiar(s.formacion, i, { ...x, dato: v }))} max={60} />
            <Texto etiqueta="Valor" valor={x.valor} onCambio={(v) => poner('formacion', cambiar(s.formacion, i, { ...x, valor: v }))} max={300} />
            <button type="button" className="btn fantasma chico" onClick={() => poner('formacion', quitar(s.formacion, i))}>Quitar</button>
          </div>
        ))}
      </Grupo>

      <Grupo titulo={`Habilidades (${s.habilidades.length})`} ayuda="Tarjetas con un área y sus herramientas."
        accion={<button type="button" className="btn chico prim" onClick={() => poner('habilidades', [...s.habilidades, nuevaHabilidad()])}><IcoMas tam={14} />Agregar habilidad</button>}>
        {s.habilidades.map((h, i) => {
          const l = s.habilidades;
          return (
            <Elemento key={i} n={i} total={l.length} titulo={h.titulo} abierto={false}
              onSubir={() => poner('habilidades', mover(l, i, -1))} onBajar={() => poner('habilidades', mover(l, i, 1))}
              onQuitar={() => poner('habilidades', quitar(l, i))}>
              <div className="dos-col">
                <Texto etiqueta="Área" valor={h.area} onCambio={(v) => poner('habilidades', cambiar(l, i, { ...h, area: v }))} placeholder="Diseño" max={40} />
                <Texto etiqueta="Título" valor={h.titulo} onCambio={(v) => poner('habilidades', cambiar(l, i, { ...h, titulo: v }))} placeholder="Interfaces" max={60} />
              </div>
              <Comas key={h.items.join()} etiqueta="Herramientas" valor={h.items} onCambio={(v) => poner('habilidades', cambiar(l, i, { ...h, items: v }))} />
            </Elemento>
          );
        })}
      </Grupo>

      <Grupo titulo={`Competencias (${s.competencias.length})`} ayuda="Habilidades personales con un ejemplo."
        accion={<button type="button" className="btn chico prim" onClick={() => poner('competencias', [...s.competencias, nuevaCompetencia()])}><IcoMas tam={14} />Agregar competencia</button>}>
        {s.competencias.map((c, i) => {
          const l = s.competencias;
          return (
            <Elemento key={i} n={i} total={l.length} titulo={c.titulo} abierto={false}
              onSubir={() => poner('competencias', mover(l, i, -1))} onBajar={() => poner('competencias', mover(l, i, 1))}
              onQuitar={() => poner('competencias', quitar(l, i))}>
              <Texto etiqueta="Competencia" valor={c.titulo} onCambio={(v) => poner('competencias', cambiar(l, i, { ...c, titulo: v }))} max={60} />
              <Texto etiqueta="Descripción" valor={c.descripcion} onCambio={(v) => poner('competencias', cambiar(l, i, { ...c, descripcion: v }))} largo max={400} />
            </Elemento>
          );
        })}
      </Grupo>
    </>
  );
}
