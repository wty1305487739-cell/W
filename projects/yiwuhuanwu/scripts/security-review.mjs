// 只读源码扫描。结果仅供人工审查，不运行HTTP请求或业务测试。
import{readdirSync,readFileSync,writeFileSync,mkdirSync}from'node:fs';import{join,relative}from'node:path';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),files=[];function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){if(['node_modules','admin-ui','uploads'].includes(e.name))continue;const p=join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(m?js|vue)$/.test(e.name))files.push(p);}}
for(const dir of ['server','public','frontend','scripts'])walk(join(root,dir));
const checks=[['动态执行代码',/\beval\s*\(|new\s+Function\s*\(/],['启用shell执行',/shell\s*:\s*true/],['源码内私钥文本',/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/],['疑似硬编码凭据',/(?:api[_-]?key|app[_-]?secret|password|token)\s*[:=]\s*['"][A-Za-z0-9/+_=.-]{12,}['"]/i]],findings=[];
for(const file of files){if(file.endsWith('security-review.mjs'))continue;readFileSync(file,'utf8').split('\n').forEach((line,i)=>{for(const[type,pattern]of checks)if(pattern.test(line))findings.push({file:relative(root,file),line:i+1,type});});}
const result={at:new Date().toISOString(),scope:'只读源码特征扫描，未读取.env、数据库、密钥、上传文件，不包含动态渗透或业务测试',files:files.length,findings,limits:['无匹配不代表不存在漏洞','权限/账务/回调需结合人工代码审查及Computer Use走查','不构成等级保护测评报告']};
const folder=join(root,'docs/全链路整改/证据/S6');mkdirSync(folder,{recursive:true});writeFileSync(join(folder,'源码特征扫描.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({files:result.files,findings:result.findings}));
