import { useApp } from '@core/viewmodel/AppContexto';
import { Catalogo } from '@templates/view/Catalogo';
import { EditorPlantilla } from '@templates/view/EditorPlantilla';
import { IcoCapas, IcoPanel } from '@shared/view/Iconos';
import './plantillas.css';

export function PlantillasView({ onMenu }: { onMenu: () => void }) {
  const { subruta } = useApp();
  const id = Number(subruta.split('/')[0]) || null;
  return id ? <EditorPlantilla key={id} id={id} onMenu={onMenu} /> : (
    <>
      <header className="barra-sup">
        <button type="button" className="btn fantasma icono" onClick={onMenu} data-tooltip="Mostrar u ocultar menú (Alt+B)" aria-label="Menú"><IcoPanel /></button>
        <h1><span className="icono-mod"><IcoCapas tam={17} /></span>Plantillas</h1>
        <span className="separa" />
        <span className="muted" style={{ fontSize: 13 }}>Cascada de 3 capas: sitio → tipo de artículo o sección → bloque</span>
      </header>
      <div className="contenido"><Catalogo /></div>
    </>
  );
}
