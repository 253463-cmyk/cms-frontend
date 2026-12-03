import type { ReactNode } from 'react';
import { ESTILOS_PARRAFO, estiloDeFormatos, SECCIONES_LANDING, TIPOS_ARTICULO } from '@editor/model/editor.model';
import type { useDocumentoViewModel, Pestana } from '@editor/viewmodel/useDocumentoViewModel';
import {
  IcoCelular, IcoCita, IcoCursiva, IcoDeshacer, IcoEnlace, IcoEscritorio, IcoExterno, IcoImagen, IcoInspector, IcoNegrita,
  IcoNumerada, IcoRehacer, IcoSeparador, IcoSubrayado, IcoVinetas, IcoCapas, IcoCheck,
} from '@shared/view/Iconos';

type VM = ReturnType<typeof useDocumentoViewModel>;

interface BotonProps { icono: ReactNode; texto: string; atajo?: string; activo?: boolean; grande?: boolean; onClick: () => void; deshabilitado?: boolean }

function Boton({ icono, texto, atajo, activo, grande, onClick, deshabilitado }: BotonProps) {
  return (
    <button type="button" className={`cb ${grande ? 'grande' : ''}`} aria-pressed={activo} disabled={deshabilitado}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      data-tooltip={atajo ? `${texto} (${atajo})` : texto} aria-label={texto}>
      {icono}{grande && <span>{texto}</span>}
    </button>
  );
}

function Grupo({ nombre, children }: { nombre: string; children: ReactNode }) {
  return <div className="grupo"><div className="grupo-cuerpo">{children}</div><span className="grupo-nombre">{nombre}</span></div>;
}

const PESTANAS: { id: Pestana; nombre: string; soloPost?: boolean }[] = [
  { id: 'inicio', nombre: 'Inicio' }, { id: 'insertar', nombre: 'Insertar', soloPost: true },
  { id: 'diseno', nombre: 'Diseño' }, { id: 'vista', nombre: 'Vista' },
];

export function Cinta({ vm }: { vm: VM }) {
  const esPost = vm.doc?.tipo === 'post';
  const f = vm.formatos;
  const estilo = estiloDeFormatos(f);
  const off = !vm.listo;
  return (
    <div className="cinta">
      <div className="cinta-pestanas" role="tablist">
        {PESTANAS.filter((p) => esPost || !p.soloPost).map((p) => (
          <button key={p.id} type="button" role="tab" aria-selected={vm.pestana === p.id} onClick={() => vm.setPestana(p.id)}>{p.nombre}</button>
        ))}
      </div>
      <div className="cinta-panel" role="tabpanel">
        {vm.pestana === 'inicio' && (
          <>
            <Grupo nombre="Historial">
              <Boton icono={<IcoDeshacer />} texto="Deshacer" atajo="Ctrl+Z" onClick={vm.cmd.deshacer} deshabilitado={off} />
              <Boton icono={<IcoRehacer />} texto="Rehacer" atajo="Ctrl+Y" onClick={vm.cmd.rehacer} deshabilitado={off} />
            </Grupo>
            {esPost ? (
              <>
                <Grupo nombre="Fuente">
                  <Boton icono={<IcoNegrita />} texto="Negrita" atajo="Ctrl+B" activo={!!f.bold} onClick={() => vm.cmd.formato('bold')} deshabilitado={off} />
                  <Boton icono={<IcoCursiva />} texto="Cursiva" atajo="Ctrl+I" activo={!!f.italic} onClick={() => vm.cmd.formato('italic')} deshabilitado={off} />
                  <Boton icono={<IcoSubrayado />} texto="Subrayado" atajo="Ctrl+U" activo={!!f.underline} onClick={() => vm.cmd.formato('underline')} deshabilitado={off} />
                  <Boton icono={<IcoEnlace />} texto="Enlace" atajo="Ctrl+K" activo={!!f.link} onClick={() => { void vm.cmd.enlace(); }} deshabilitado={off} />
                </Grupo>
                <Grupo nombre="Párrafo">
                  <Boton icono={<IcoVinetas />} texto="Viñetas" activo={f.list === 'bullet'} onClick={() => vm.cmd.lista('bullet')} deshabilitado={off} />
                  <Boton icono={<IcoNumerada />} texto="Numeración" activo={f.list === 'ordered'} onClick={() => vm.cmd.lista('ordered')} deshabilitado={off} />
                  <Boton icono={<IcoCita />} texto="Cita" atajo="Alt+Q" activo={estilo === 'cita'} onClick={() => vm.cmd.bloque(estilo === 'cita' ? 'parrafo' : 'cita')} deshabilitado={off} />
                </Grupo>
                <Grupo nombre="Estilos">
                  <div className="galeria-estilos">
                    {ESTILOS_PARRAFO.map((s) => (
                      <button key={s.id} type="button" className={`estilo e-${s.id}`} aria-pressed={estilo === s.id} disabled={off}
                        onMouseDown={(e) => e.preventDefault()} onClick={() => vm.cmd.bloque(s.id)} data-tooltip={`${s.nombre} (${s.atajo})`}>
                        <span>AaBb</span><small>{s.nombre}</small>
                      </button>
                    ))}
                  </div>
                </Grupo>
              </>
            ) : (
              <Grupo nombre="Ir a la sección">
                <div className="saltos">
                  {SECCIONES_LANDING.map((s) => <button key={s.clave} type="button" className="btn chico" disabled={off} onClick={() => vm.cmd.seccion(s.clave)}>{s.nombre}</button>)}
                </div>
              </Grupo>
            )}
            <Grupo nombre="Documento">
              <Boton grande icono={<IcoCheck />} texto="Guardar" atajo="Ctrl+S" onClick={() => { void vm.guardar(); }} deshabilitado={off} />
            </Grupo>
            {!esPost && <p className="pista">Haz clic en cualquier texto de la página para cambiarlo. Sobre cada lista aparecen botones para <b>agregar</b>, <b>mover</b> o <b>quitar</b> elementos; las imágenes se cambian con un clic.</p>}
          </>
        )}
        {vm.pestana === 'insertar' && esPost && (
          <>
            <Grupo nombre="Ilustraciones">
              <Boton grande icono={<IcoImagen />} texto="Imagen" atajo="Alt+M" onClick={vm.cmd.imagen} deshabilitado={off} />
              <Boton grande icono={<IcoImagen />} texto="Portada" onClick={vm.cmd.portada} deshabilitado={off} />
            </Grupo>
            <Grupo nombre="Texto">
              <Boton grande icono={<IcoEnlace />} texto="Enlace" atajo="Ctrl+K" onClick={() => { void vm.cmd.enlace(); }} deshabilitado={off} />
              <Boton grande icono={<IcoSeparador />} texto="Separador" onClick={vm.cmd.separador} deshabilitado={off} />
              <Boton grande icono={<IcoCita />} texto="Cita" atajo="Alt+Q" onClick={() => vm.cmd.bloque('cita')} deshabilitado={off} />
            </Grupo>
          </>
        )}
        {vm.pestana === 'diseno' && vm.meta && (
          <>
            <Grupo nombre="Plantilla">
              <select className="entrada" style={{ width: 210 }} value={vm.meta.plantilla_id ?? ''} aria-label="Plantilla"
                onChange={(e) => { void vm.cambiarDiseno({ plantilla_id: Number(e.target.value) }); }}>
                {vm.plantillas.filter((p) => !p.archivada || p.id === vm.meta?.plantilla_id).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
              {vm.meta.plantilla_id && (
                <Boton grande icono={<IcoCapas />} texto="Editar plantilla" onClick={() => vm.irA('plantillas', String(vm.meta?.plantilla_id))} />
              )}
            </Grupo>
            {esPost && (
              <Grupo nombre="Tipo de artículo (capa 2)">
                <div className="segmentado" role="group" aria-label="Tipo de artículo">
                  {TIPOS_ARTICULO.map((t) => (
                    <button key={t.id} type="button" aria-pressed={vm.meta?.tipo_articulo === t.id} data-tooltip={t.ayuda}
                      onClick={() => { void vm.cambiarDiseno({ tipo_articulo: t.id }); }}>{t.nombre}</button>
                  ))}
                </div>
              </Grupo>
            )}
            <p className="pista">La plantilla define colores, letras y espacios. Cambiarla aquí solo afecta a {esPost ? 'esta entrada' : 'la landing'}.</p>
          </>
        )}
        {vm.pestana === 'vista' && (
          <>
            <Grupo nombre="Dispositivo">
              <Boton grande icono={<IcoEscritorio />} texto="Escritorio" activo={vm.vista === 'escritorio'} onClick={() => vm.setVista('escritorio')} />
              <Boton grande icono={<IcoCelular />} texto="Celular" activo={vm.vista === 'celular'} onClick={() => vm.setVista('celular')} />
            </Grupo>
            <Grupo nombre="Zoom">
              <div className="segmentado">
                {[75, 90, 100, 125].map((z) => <button key={z} type="button" aria-pressed={vm.zoom === z} onClick={() => vm.setZoom(z)}>{z}%</button>)}
              </div>
            </Grupo>
            <Grupo nombre="Mostrar">
              <Boton grande icono={<IcoInspector />} texto="Panel derecho" atajo="Alt+I" activo={vm.inspector} onClick={() => vm.setInspector(!vm.inspector)} />
              {vm.doc?.estado !== 'borrador' && (
                <a className="cb grande" href={vm.urlPublica} target="_blank" rel="noopener noreferrer" data-tooltip="Abrir lo que ve la gente"><IcoExterno /><span>Ver publicado</span></a>
              )}
            </Grupo>
          </>
        )}
      </div>
    </div>
  );
}
