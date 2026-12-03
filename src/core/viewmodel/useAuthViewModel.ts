import { useCallback, useEffect, useState } from 'react';
import type { Usuario } from '@core/model/app.model';
import { authService } from '@core/service/auth.service';
import { ErrorApi } from '@shared/model/shared.model';

export function useAuthViewModel() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [sitioUrl, setSitioUrl] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    authService.actual()
      .then((s) => { setUsuario(s.usuario); setSitioUrl(s.sitio_url); })
      .catch((e: ErrorApi) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const entrar = useCallback(async (email: string, password: string) => {
    setEnviando(true);
    setError('');
    try {
      const s = await authService.entrar(email, password);
      setUsuario(s.usuario);
      setSitioUrl(s.sitio_url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }, []);

  const salir = useCallback(async () => {
    try { await authService.salir(); } catch { /* la sesión ya no existe */ }
    setUsuario(null);
    await authService.actual().catch(() => undefined);
  }, []);

  return { usuario, sitioUrl, cargando, error, enviando, entrar, salir };
}
