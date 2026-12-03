import { useMemo } from 'react';
import { AppContexto, type AppServicios } from '@core/viewmodel/AppContexto';
import { useAuthViewModel } from '@core/viewmodel/useAuthViewModel';
import { useCoreViewModel } from '@core/viewmodel/useCoreViewModel';
import { AppShell } from '@core/view/AppShell';
import { AyudaAtajos } from '@core/view/AyudaAtajos';
import { LoginView } from '@core/view/LoginView';
import { DashboardView } from '@dashboard/view/DashboardView';
import { EditorView } from '@editor/view/EditorView';
import { PlantillasView } from '@templates/view/PlantillasView';
import { PilaAvisos } from '@shared/view/Avisos';
import { DialogoConfirmar, DialogoTexto } from '@shared/view/Dialogos';
import { CapaTooltips } from '@shared/view/Tooltip';

export function App() {
  const auth = useAuthViewModel();
  const core = useCoreViewModel();

  const servicios = useMemo<AppServicios | null>(() => auth.usuario && ({
    usuario: auth.usuario, sitioUrl: auth.sitioUrl, avisar: core.avisar, confirmar: core.confirmar, preguntar: core.preguntar,
    ir: core.ir, subruta: core.subruta,
  }), [auth.usuario, auth.sitioUrl, core.avisar, core.confirmar, core.preguntar, core.ir, core.subruta]);

  if (auth.cargando) return <div className="cargando-app">Cargando el CMS…</div>;

  return (
    <>
      {!servicios ? (
        <LoginView error={auth.error} enviando={auth.enviando} onEntrar={auth.entrar} />
      ) : (
        <AppContexto.Provider value={servicios}>
          <AppShell usuario={servicios.usuario} modulo={core.modulo} tema={core.tema} menuCerrado={core.menuCerrado}
            onTema={core.alternarTema} onSalir={auth.salir} onAtajos={() => core.setAyuda(true)}>
            {core.modulo === 'dashboard' && <DashboardView onMenu={core.alternarMenu} />}
            {core.modulo === 'editor' && <EditorView onMenu={core.alternarMenu} />}
            {core.modulo === 'plantillas' && <PlantillasView onMenu={core.alternarMenu} />}
          </AppShell>
        </AppContexto.Provider>
      )}
      {core.ayuda && <AyudaAtajos onCerrar={() => core.setAyuda(false)} />}
      {core.confirmacion && <DialogoConfirmar c={core.confirmacion} />}
      {core.peticion && <DialogoTexto p={core.peticion} />}
      <PilaAvisos avisos={core.avisos} onCerrar={core.quitarAviso} />
      <CapaTooltips />
    </>
  );
}
