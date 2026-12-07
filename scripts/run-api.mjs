import newman from 'newman';
import { startMockServer } from './mock-server.mjs';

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

newman.run({
  collection: 'postman/Toolshop-API.postman_collection.json',
  environment: 'postman/Toolshop.postman_environment.json',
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
  process.exitCode = summary.run.failures.length ? 1 : 0;
});
