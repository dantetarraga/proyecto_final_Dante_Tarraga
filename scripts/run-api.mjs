import newman from 'newman';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startMockServer } from './mock-server.mjs';

const REPORT_START = '00 Reporte - iniciar';
const REPORT_SHOW = '99 Reporte - mostrar';

const folders = process.argv.slice(2);
const port = Number(process.env.MOCK_PORT) || 3100;

const now = new Date();
const minute = now.getMinutes();
if (minute >= 56 || minute < 6) {
  const resume = new Date(now);
  resume.setHours(now.getHours() + (minute >= 56 ? 1 : 0), 6, 0, 0);
  console.log(`Toolshop reinicia sus datos cada hora en punto. Esperando hasta las ${resume.toLocaleTimeString()} para empezar.`);
  await new Promise(resolve => setTimeout(resolve, resume - now));
}
const server = await startMockServer(port).catch(err => {
  if (err.code !== 'EADDRINUSE') throw err;
  console.log(`El puerto ${port} está en uso; el mock usará un puerto libre.`);
  return startMockServer(0);
});
const mockPort = server.address().port;

function writeClassReport(summary) {
  const executions = [...new Map(summary.run.executions.map(ex => [ex.cursor.ref, ex])).values()];
  const filas = executions.flatMap(ex => (ex.assertions || []).map(a => ({
    request: ex.item.name,
    prueba: a.assertion,
    estado: a.error ? 'FALLÓ' : 'PASÓ',
    detalle: a.error ? a.error.message : '',
  })));
  const pasaron = filas.filter(f => f.estado === 'PASÓ').length;
  const texto = [
    `Reporte de pruebas · ${new Date().toLocaleString()}`,
    `Pruebas: ${filas.length} · Pasaron: ${pasaron} · Fallaron: ${filas.length - pasaron}`,
    '',
    ...filas.map(f => `${f.estado}: ${f.request} | ${f.prueba}${f.detalle ? ` → ${f.detalle}` : ''}`),
  ].join('\n');
  mkdirSync('reports/api', { recursive: true });
  writeFileSync('reports/api/reporte-pruebas.txt', `${texto}\n`);
  console.log(`Reporte de pruebas: ${pasaron} de ${filas.length} pasaron (reports/api/reporte-pruebas.txt)`);
}

newman.run({
  collection: 'postman/Toolshop-API.postman_collection.json',
  environment: 'postman/Toolshop.postman_environment.json',
  envVar: [{ key: 'mockUrl', value: `http://localhost:${mockPort}` }],
  folder: folders.length ? [REPORT_START, ...folders, REPORT_SHOW] : undefined,
  reporters: ['cli', 'htmlextra', 'junit'],
  reporter: {
    htmlextra: {
      export: 'reports/api/toolshop-api-report.html',
      title: 'Toolshop API - proyecto_final_Dante_Tarraga',
      browserTitle: 'Reporte API Toolshop',
      showEnvironmentData: true,
      skipSensitiveData: true,
    },
    junit: { export: 'reports/api/junit.xml' },
  },
}, (err, summary) => {
  server.close();
  if (err) {
    console.error(err);
    process.exitCode = 1;
    return;
  }
  writeClassReport(summary);
  process.exitCode = summary.run.failures.length ? 1 : 0;
});
