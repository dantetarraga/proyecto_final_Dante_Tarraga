import newman from 'newman';
import { mkdirSync, writeFileSync } from 'node:fs';
import { startMockServer } from './mock-server.mjs';

const REPORT_FOLDER = 'Reporte';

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

function folderPath(item) {
  const names = [];
  for (let parent = item.parent(); parent && parent.parent; parent = parent.parent()) names.unshift(parent.name);
  return names.slice(1).join(' / ');
}

function writeRunReport(summary) {
  const executions = [...new Map(summary.run.executions.map(ex => [ex.cursor.ref, ex])).values()];
  const rows = executions.flatMap(ex => (ex.assertions || []).map(a => ({
    request: ex.item.name,
    test: a.assertion,
    status: a.error ? 'FALLÓ' : 'PASÓ',
    detail: a.error ? a.error.message : '',
  })));
  const passed = rows.filter(r => r.status === 'PASÓ').length;
  const text = [
    `Corrida de Newman · ${new Date().toLocaleString()}`,
    `Pruebas: ${rows.length} · Pasaron: ${passed} · Fallaron: ${rows.length - passed}`,
    '',
    ...rows.map(r => `${r.status}: ${r.request} | ${r.test}${r.detail ? ` → ${r.detail}` : ''}`),
  ].join('\n');
  mkdirSync('reports/api', { recursive: true });
  writeFileSync('reports/api/reporte-pruebas.txt', `${text}\n`);
  console.log(`Corrida: ${passed} de ${rows.length} pruebas pasaron (reports/api/reporte-pruebas.txt)`);
  const reportExecutions = executions.filter(ex => folderPath(ex.item) === REPORT_FOLDER);
  if (reportExecutions.length) writeClassReport(reportExecutions);
}

function writeClassReport(executions) {
  const rows = executions.flatMap(ex => (ex.assertions || []).map(a => ({
    request: ex.item.name,
    code: ex.response ? ex.response.code : '',
    ms: ex.response ? ex.response.responseTime : '',
    test: a.assertion,
    status: a.error ? 'FALLÓ' : 'PASÓ',
    detail: a.error ? a.error.message : '',
  })));
  const passed = rows.filter(r => r.status === 'PASÓ').length;
  const line = r => `${r.status}: ${r.request} | ${r.test}${r.detail ? ` → ${r.detail}` : ''}`;
  const md = [
    '# Reporte de pruebas de API · Toolshop',
    '',
    `Carpeta **${REPORT_FOLDER}** de \`API Toolshop - Postman/postman/Suite-API-Toolshop.postman_collection.json\` (${executions.length} requests), environment Toolshop - Practice Software Testing (\`apiVersion\` 5.0.0). Fecha de la corrida: ${new Date().toLocaleString('es-PE')}`,
    '',
    `**Pruebas: ${rows.length} · Pasaron: ${passed} · Fallaron: ${rows.length - passed} · Aprobación: ${rows.length ? (passed * 100 / rows.length).toFixed(1) : '0.0'} %**`,
    '',
    '| # | Request | Código | ms | Prueba | Estado |',
    '|---:|---|---:|---:|---|---|',
    ...rows.map((r, i) => `| ${i + 1} | ${r.request} | ${r.code} | ${r.ms} | ${r.test}${r.detail ? ` → ${r.detail}` : ''} | ${r.status} |`),
    '',
    'Texto del reporte (el mismo que muestra la pestaña Visualization del request 05):',
    '',
    '```',
    ...rows.map(line),
    '```',
    '',
  ].join('\n');
  mkdirSync('API Toolshop - Postman/reportes', { recursive: true });
  writeFileSync('API Toolshop - Postman/reportes/reporte-S29.md', md);
  console.log(`Reporte de la clase: ${passed} de ${rows.length} pasaron (API Toolshop - Postman/reportes/reporte-S29.md)`);
}

newman.run({
  collection: 'API Toolshop - Postman/postman/Suite-API-Toolshop.postman_collection.json',
  environment: 'API Toolshop - Postman/postman/Toolshop.postman_environment.json',
  envVar: [{ key: 'mockUrl', value: `http://localhost:${mockPort}` }],
  folder: folders.length ? folders : undefined,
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
  writeRunReport(summary);
  process.exitCode = summary.run.failures.length ? 1 : 0;
});
