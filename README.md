# Mi Refugio · Lista de regalos

Aplicación personal estática para GitHub Pages. No requiere servidor, cuenta ni inicio de sesión.

## Funciones
- Crear, editar y eliminar deseos.
- Diez categorías iniciales, búsqueda, filtros, prioridades y estados.
- Favoritos y resumen de presupuesto.
- Importar y exportar copias JSON.
- Diseño nocturno adaptable con paisaje vectorial, nubes y estrellas animadas.
- Ambiente sonoro generativo (tonos y viento sintetizados en el navegador), activado solo tras pulsar el reproductor.

## Publicar en GitHub Pages
1. Abre **Settings → Pages** en este repositorio.
2. En **Build and deployment**, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/ (root)`.
4. Pulsa **Save** y espera a que termine el despliegue.
5. La dirección será https://gangstermlt.github.io/-mi-lista-regalos/

## Datos y privacidad
Los datos se guardan en `localStorage` del navegador. No se sincronizan automáticamente entre dispositivos ni se envían a un servidor. Exporta una copia JSON periódicamente. Si borras los datos del navegador, podrás restaurarlos importando esa copia.

## Sonido
El ambiente sonoro se genera localmente con Web Audio API. No contiene canciones comerciales ni pistas de piano/fantasía grabadas. El navegador exige una interacción del usuario para iniciarlo.