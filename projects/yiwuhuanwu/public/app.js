// 旧静态入口只打开客户端；各端使用自己的入口模块。
import { startApp } from './shared/app.js';
await startApp('client');
