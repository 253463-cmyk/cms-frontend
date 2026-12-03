# cms-frontend · App del CMS de Eli Escobar

**Frontend** del CMS que administra el **blog académico** y la **landing page profesional** de María Elizabeth
Velázquez Escobar (Ing. en TI e Innovación Digital · UP Chiapas).

Hecho con **React 19 + TypeScript + Vite**, con arquitectura **MVVM** por módulo. Consume la API REST del
repositorio **cms-api** (FastAPI).

## Módulos

| Módulo | Qué hace |
|--------|----------|
| **Dashboard** | Métricas de los dos sitios: periodo (1 día a 1 año), sitio (todos, landing o blog), visitas, visitantes únicos, retención, proporción, gráfica en el tiempo, ranking y exportar CSV |
| **Editor** | Arriba eliges **¿Qué quieres editar? Blog \| Landing**. En **Blog** hay pestañas: *Entradas* (lista con filtros y papelera), *Foto y cuatrimestre*, *Proyectos*, *Trayectoria* y *Sobre mí* (información, habilidades y competencias), con autoguardado y vista previa del blog real. En **Landing**, sus secciones. Editor **tipo Word** (cinta Inicio · Insertar · Diseño · Vista) sobre la página real, panel de publicación y barra de estado. Autoguardado, publicar, descartar |
| **Plantillas** | Catálogo y editor de estilos en **cascada de 3 capas**: sitio → tipo de artículo / sección → bloque, con vista previa en vivo y árbol de cascada |

## Arquitectura MVVM

```
src/
├── core/        Armazón: sesión, menú lateral, tema claro/oscuro, atajos globales, navegación (#dashboard, #editor/blog/3…)
├── shared/      Cliente de la API (cookie + X-CSRF-Token), formatos, íconos, avisos, ventanas, tooltips
├── dashboard/   model · service · viewmodel · view
├── editor/      model · service · viewmodel · view
└── templates/   model · service · viewmodel · view
```

| Capa | Responsabilidad | Ejemplo |
|------|-----------------|---------|
| **model/** | Tipos de TypeScript y funciones puras, sin React | `resolverBloque()` (cascada), `aCsv()`, `mover()` / `marcarActual()` (perfil) |
| **service/** | Llamadas a la API REST | `editorService.publicar(id)` → `POST /api/documentos/{id}/publicar` |
| **viewmodel/** | Hooks con el estado y las acciones de la pantalla | `useDocumentoViewModel`, `usePerfilViewModel` (autoguardado, publicar) |
| **view/** | Componentes que solo dibujan lo que da el ViewModel | `EditorWord`, `Cinta`, `Inspector` |

Flujo: **View → ViewModel → Service → API REST**. El Model lo usan todas las capas.

## Patrones de interacción

| Patrón | Dónde se ve |
|--------|-------------|
| Habituación | Cinta de opciones como Word y mismos atajos (Ctrl+B, Ctrl+Z, Ctrl+S); el mismo menú y barra superior en todos los módulos |
| Exploración segura | Tooltips en cada botón; borradores; descartar cambios; papelera y archivado con *Deshacer*; vista previa de plantillas antes de guardar |
| Gratificación instantánea | La página se ve como publicada mientras escribes; estado "Guardado"; aviso con *Verla* al publicar |
| Cambios a mitad del camino | Cambiar plantilla o tipo en cualquier momento; ocultar secciones sin borrarlas; quitar un ajuste vuelve a heredar |
| Memoria espacial | Menú izquierda, cinta arriba, página al centro, panel derecha, estado abajo |
| Solo teclado | `?` atajos · `G`+`D/E/P` módulos · `Alt+B` menú · `Alt+T` tema · `Ctrl+S` · `Alt+P` publicar · `Alt+0/2/3/Q` estilos · `Esc` |

## Cómo correrlo

Necesitas Node.js 20 o más nuevo y la API corriendo (repositorio **cms-api**, en `http://localhost:8080`).

```bash
npm ci          # instala dependencias
npm run dev     # abre http://localhost:5173 (las rutas /api se reenvían a la API)
npm test        # 17 pruebas con Vitest (cascada de plantillas, editor, perfil del blog, dashboard, navegación)
npm run build   # compila la app dentro de ../cms-api/src/blog_cms/static/app
```

Pon los dos repositorios en la misma carpeta (`cms-api` y `cms-frontend` lado a lado). Si la API está en otro lugar,
usa `CMS_API_DIR` para la carpeta y `CMS_API_URL` para la dirección:

```bash
CMS_API_URL=http://localhost:8080 npm run dev
```

En producción la API sirve la app compilada en `/` (puerto 8080, o 8443 con HTTPS a través del proxy).
