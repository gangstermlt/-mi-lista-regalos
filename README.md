# Mi Refugio · Lista de regalos (v2)

Aplicación personal y estática para GitHub Pages, reescrita con **Vite + TypeScript** (sin dependencias en producción).

## Qué cambia respecto a la v1
- Código dividido en módulos tipados (`src/`) en vez de un `index.html` de 40 KB.
- **Seguridad:** las tarjetas se construyen con el DOM (nada de `innerHTML`); las URLs solo admiten `http(s)`, así que una copia importada con `javascript:` ya no puede ejecutarse.
- **Importación validada:** cada deseo se sanea (campos, categoría, precio, duplicados) y se descartan los inválidos.
- **Guardado robusto:** aviso si el navegador no deja guardar; `crypto.randomUUID` con alternativa.
- **Funciones nuevas:** ordenar, filtro por prioridad, botón rápido «Conseguido», contador de resultados, valor ya conseguido, copia con fecha en el nombre, enlaces `#catalogo` / `#favoritos`.
- **Accesibilidad:** foco atrapado y devuelto en el modal, `aria-pressed`, `aria-live`, etiquetas en filtros.
- **Rendimiento:** el fondo ya no anima `filter` a pantalla completa, menos partículas en móvil, el audio se pausa con la pestaña oculta, fuentes sin bloquear el render.
- Eliminado código muerto (paisaje SVG oculto, `categories.json` sin usar, `data-scene`).

## Desarrollo
```bash
npm install
npm run dev        # servidor local
npm run build      # comprueba tipos y genera /dist
```

## Publicar en GitHub Pages
1. Sube el contenido de esta carpeta a la rama `main`.
2. En **Settings → Pages → Build and deployment**, elige **GitHub Actions**.
3. Cada `push` a `main` despliega automáticamente: https://gangstermlt.github.io/-mi-lista-regalos/

## Datos y privacidad
Los datos viven en `localStorage` del navegador (clave `mi-refugio-regalos`, compatible con la v1). Exporta una copia JSON de vez en cuando.
