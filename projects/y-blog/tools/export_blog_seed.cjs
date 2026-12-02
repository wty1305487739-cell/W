/* Export the trusted local content file for the Python community service. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'site/blog-data.js'),'utf8'),context);
fs.mkdirSync(path.join(root,'backend'),{recursive:true});
fs.writeFileSync(path.join(root,'backend/content-seed.json'),JSON.stringify(context.window.DEMO_DATA,null,2)+'\n');
console.log('已更新本地社区内容种子。');
