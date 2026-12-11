// Junta runtime + polyfills + main en un solo archivo, que es el que HSI carga.
// Los estilos globales (src/styles.scss) no se incluyen: dentro de HSI el
// componente toma el theme de Angular Material de HSI.
const fs = require('fs');
const path = require('path');
const concat = require('concat');

const NOMBRE = 'ejemplo-material';
const origen = path.join(__dirname, 'build', NOMBRE);
const destino = path.join(__dirname, '..', 'dist', `${NOMBRE}.js`);

const archivos = ['runtime.js', 'polyfills.js', 'main.js'].map((f) => path.join(origen, f));

fs.mkdirSync(path.dirname(destino), { recursive: true });
concat(archivos, destino).then(() => console.log(`Generado ${path.relative(process.cwd(), destino)}`));
