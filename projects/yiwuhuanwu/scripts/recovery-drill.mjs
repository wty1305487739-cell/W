import {DatabaseSync,backup} from 'node:sqlite';
import {mkdtempSync,mkdirSync,copyFileSync,cpSync,existsSync,writeFileSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {performance} from 'node:perf_hooks';
import {openDatabase,now} from '../server/db.mjs';
import {service} from '../server/service.mjs';
import {createApplication} from '../server/index.mjs';
const temp=mkdtempSync(join(tmpdir(),'yiwu-full-restore-')),source=join(temp,'source'),archive=join(temp,'backup'),target=join(temp,'restored');for(const d of[source,archive,target])mkdirSync(d,{recursive:true});let app;
try{
  const original=new DatabaseSync(process.env.DB_PATH||'data/app.sqlite',{readOnly:true});await backup(original,join(source,'app.sqlite'));original.close();copyFileSync('data/recipient.key',join(source,'recipient.key'));if(existsSync('public/uploads'))cpSync('public/uploads',join(source,'uploads'),{recursive:true});else mkdirSync(join(source,'uploads'));
  const db=openDatabase(join(source,'app.sqlite')),s=service(db,{dataKey:readFileSync(join(source,'recipient.key'))});
  const phone=`139${String(Date.now()).slice(-8)}`,uid=s.createUser({name:'恢复演练虚拟用户',phone,password:'restoreTest123456'});s.change(uid,'cash',50000,0,'drill_opening','restore');s.change(uid,'credit',50000,0,'drill_opening','restore');
  const order=s.checkout(s.one('SELECT * FROM users WHERE id=?',uid),{product_id:1,address:'恢复演练虚构收货地址',request_key:'restore-drill'}),withdrawal=s.withdraw({id:uid},{amount:10,channel:'bank',recipient:'恢复测试人 6222000000000000 虚构银行'});
  const aid=s.one("SELECT id FROM users WHERE role='admin' ORDER BY id LIMIT 1").id;
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jSZkAAAAASUVORK5CYII=','base64');writeFileSync(join(source,'uploads','recovery-drill.png'),png);
  const cutoff=now();await backup(db,join(archive,'app.sqlite'));db.close();copyFileSync(join(source,'recipient.key'),join(archive,'recipient.key'));cpSync(join(source,'uploads'),join(archive,'uploads'),{recursive:true});
  const start=performance.now();cpSync(archive,target,{recursive:true});app=createApplication({database:join(target,'app.sqlite'),dataKeyPath:join(target,'recipient.key'),uploadsRoot:join(target,'uploads'),demo:false,jobs:false});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${app.server.address().port}`;
  async function request(path,data,cookie){const r=await fetch(origin+(path.startsWith('/admin/')?'/api/erp':'/api/client')+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Cookie:cookie||''},body:data===undefined?undefined:JSON.stringify(data)});const value=await r.json();if(!r.ok)throw Error(`${path}: ${JSON.stringify(value)}`);return{value,cookie:r.headers.get('set-cookie')?.split(';')[0]};}
  const login=await request('/login',{phone,password:'restoreTest123456'}),orders=await request('/orders',undefined,login.cookie);if(!orders.value.some(o=>o.id===order.id))throw Error('历史订单未恢复');
  const image=await fetch(origin+'/uploads/recovery-drill.png');if(!image.ok||!Buffer.from(await image.arrayBuffer()).equals(png))throw Error('图片恢复失败');
  // A session for the authorized existing admin is created only in this disposable restored copy.
  const token='recovery-drill-authorized-session';const{createHash}=await import('node:crypto');app.service.run("INSERT INTO sessions(token,user_id,expires_at,portal) VALUES(?,?,?,'erp')",createHash('sha256').update(token).digest('hex'),aid,new Date(Date.now()+60000).toISOString());
  const receipt=await request(`/admin/withdrawals/${withdrawal.id}/recipient`,undefined,`yiwu_erp=${token}`);if(receipt.value.recipient!=='恢复测试人 6222000000000000 虚构银行')throw Error('密钥不能恢复收款资料');
  const result={scope:'当前本地预览数据库的临时副本，加入虚拟演练用户、订单、图片、收款资料后备份；从备份恢复到另一个目录并启动完整HTTP服务。不是生产切换或异机灾备验收。',backup_cutoff:cutoff,restoration_ms:+(performance.now()-start).toFixed(2),integrity:app.db.prepare('PRAGMA quick_check').get().quick_check,login:true,historical_order:true,image_bytes_match:true,authorized_recipient_roundtrip:true,main_database_untouched:true};mkdirSync('docs/阶段交付/证据',{recursive:true});writeFileSync('docs/阶段交付/证据/审查整改_完整恢复演练.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{if(app){await new Promise(r=>app.server.close(r));app.db.close();}rmSync(temp,{recursive:true,force:true});}
