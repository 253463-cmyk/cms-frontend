import type { Sesion } from '@core/model/app.model';
import { apiService } from '@shared/service/api.service';

/** Sesión de la app: cookie HttpOnly + token CSRF. El JWT queda para Swagger y clientes externos. */
export const authService = {
  async actual(): Promise<Sesion> {
    const s = await apiService.get<Sesion>('/api/auth/sesion');
    apiService.ponerCsrf(s.csrf);
    return s;
  },
  async entrar(email: string, password: string): Promise<Sesion> {
    const s = await apiService.post<Sesion>('/api/auth/sesion', { email, password });
    apiService.ponerCsrf(s.csrf);
    return s;
  },
  async salir(): Promise<void> {
    await apiService.borrar('/api/auth/sesion');
  },
};
