# ODDLAB ANIMATION STUDIO

Estudio de animación 3D low-poly en **HTML5, CSS3, JavaScript y Three.js (WebGL)** pensado para editar y previsualizar episodios verticales **9:16** directamente desde el navegador del iPhone sin requerir PC, servicios pagos ni créditos.

## Episodio incluido: «La Pieza Imposible» (30s)
- **Duración:** 30.0 segundos divididos en 7 escenas continuas.
- **Personajes recurrentes:**
  - **Robot ODDLAB:** cuerpo y cabeza low-poly verdes, pantalla negra con ojos luminosos verdes, antena y proyector holográfico 3D.
  - **Humano ODDLAB:** cabeza cuadrada expresiva, gorra azul y anteojos cuadrados.
- **Iluminación y estética:** taller nocturno con acentos violetas, azules y verdes.

## Cómo ejecutarlo desde el iPhone sin computadora
1. Crea una carpeta `oddlab-animation-studio` con los archivos `index.html`, `style.css`, `characters.js`, `scenes.js`, `main.js` y `README.md`.
2. Como Three.js se carga vía ES Modules (`importmap`), abre el proyecto mediante un servidor local estático (por ejemplo, una app de servidor HTTP local para iOS o subiéndolo a un hosting estático gratuito como GitHub Pages).
3. Abre la URL en Safari, tocá **▶ PLAY** para activar audio, música electrónica sintetizada, subtítulos y la secuencia de 30 segundos.
4. Usá **EDITOR 3D** para ajustar luces violeta/azul/verde, posición/zoom de cámara y disparar acciones manuales.

## Exportación de video 9:16
- El botón **EXPORT 9:16** utiliza `canvas.captureStream(30)` y `MediaRecorder` cuando el navegador lo soporta.
- En versiones de Safari/iOS donde `captureStream` o `MediaRecorder` sobre `<canvas>` no estén habilitados, el estudio muestra un aviso claro para utilizar la grabación de pantalla nativa de iOS.
