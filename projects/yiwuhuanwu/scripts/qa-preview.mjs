import { createApplication } from '../server/index.mjs';
const app = createApplication({ database: ':memory:', demo: true });
const port = Number(process.env.QA_PORT || 3001);
app.server.listen(port, '127.0.0.1', () => console.log(`独立功能测试：http://localhost:${port}/client（内存数据，退出后丢弃）`));
const stop = () => app.server.close(() => { app.db.close(); process.exit(0); });
process.on('SIGINT', stop); process.on('SIGTERM', stop);
