import { ErrorApi } from '@shared/model/shared.model';

/**
 * Cliente de la API REST del CMS.
 * La app usa la sesión (cookie HttpOnly) y manda el token CSRF en cada petición que modifica datos.
 */
let csrf = '';

export const apiService = {
  ponerCsrf(token: string) {
    csrf = token;
  },

  async pedir<T>(metodo: string, url: string, cuerpo?: unknown, esArchivo = false): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (metodo !== 'GET') headers['X-CSRF-Token'] = csrf;
    let body: BodyInit | undefined;
    if (cuerpo !== undefined) {
      if (esArchivo) body = cuerpo as FormData;
      else {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(cuerpo);
      }
    }
    let r: Response;
    try {
      r = await fetch(url, { method: metodo, headers, body, credentials: 'same-origin' });
    } catch {
      throw new ErrorApi('No hay conexión con el servidor del CMS.', 0);
    }
    if (r.status === 204) return null as T;
    const tipo = r.headers.get('content-type') ?? '';
    const datos = tipo.includes('json') ? await r.json() : await r.text();
    if (!r.ok) {
      let msg = (datos && (datos as { detail?: string }).detail) || `Algo salió mal (${r.status}).`;
      const errores = (datos as { errores?: { campo: string; mensaje: string }[] })?.errores;
      if (errores?.length) msg += ` ${errores[0].campo}: ${errores[0].mensaje}`;
      throw new ErrorApi(String(msg), r.status);
    }
    return datos as T;
  },

  get<T>(url: string) {
    return this.pedir<T>('GET', url);
  },
  post<T>(url: string, cuerpo?: unknown) {
    return this.pedir<T>('POST', url, cuerpo);
  },
  patch<T>(url: string, cuerpo: unknown) {
    return this.pedir<T>('PATCH', url, cuerpo);
  },
  borrar<T>(url: string) {
    return this.pedir<T>('DELETE', url);
  },
  subirImagen(archivo: File): Promise<string> {
    const fd = new FormData();
    fd.append('archivo', archivo);
    return this.pedir<{ url: string }>('POST', '/api/imagenes', fd, true).then((d) => d.url);
  },
  async texto(url: string): Promise<string> {
    const r = await fetch(url, { credentials: 'same-origin' });
    if (!r.ok) throw new ErrorApi(`No se pudo leer ${url}`, r.status);
    return r.text();
  },
};
