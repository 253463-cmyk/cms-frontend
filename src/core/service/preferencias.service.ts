/** Preferencias del navegador (tema, menú). Si el navegador bloquea el almacenamiento, se usan valores por defecto. */
export const preferencias = {
  leer<T>(clave: string, porDefecto: T): T {
    try {
      const v = localStorage.getItem(`cms.${clave}`);
      return v === null ? porDefecto : (JSON.parse(v) as T);
    } catch {
      return porDefecto;
    }
  },
  guardar(clave: string, valor: unknown) {
    try {
      localStorage.setItem(`cms.${clave}`, JSON.stringify(valor));
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  },
};
