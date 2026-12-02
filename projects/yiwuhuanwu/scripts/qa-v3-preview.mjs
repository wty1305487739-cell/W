// 可丢弃的内存测试环境；不访问运营数据库和真实支付渠道。
import {createApplication} from '../server/index.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const folder=mkdtempSync(join(tmpdir(),'yiwu-v3-qa-'));
const app=createApplication({database:':memory:',demo:true,jobs:false,dataKeyPath:join(folder,'key'),uploadsRoot:join(folder,'uploads')});
const s=app.service,actor=id=>s.one('SELECT * FROM users WHERE id=?',id),merchant=actor(6),buyer=actor(5),admin=actor(3),owner=actor(4);
s.change(5,'credit',2000000,0,'test_opening','v3','虚构测试额度');s.change(5,'cash',100000,0,'test_opening','v3','虚构测试现金');
const coffee=s.saveProduct(admin,{title:'手冲咖啡套装',category_id:4,price:180,shipping:10,stock:20,condition:'九成新',description:'陶瓷滤杯与玻璃分享壶，轻微使用痕迹。'});
s.saveProduct(merchant,{title:'通勤双肩包',category_id:5,price:120,shipping:10,stock:10,condition:'八成新',description:'轻便帆布通勤双肩包。'});
const camera=s.saveProduct(merchant,{title:'复古数码相机',category_id:4,price:1280,shipping:12,stock:30,condition:'九成新',description:'机身保存良好，功能正常。'});
s.run('UPDATE products SET stock=30 WHERE id=6');
for(let i=0;i<8;i++)s.checkout(buyer,{product_id:i===7?camera.id:6,quantity:1,address:'虚构收货人 测试路88号 13800000003',request_key:'v3-qa-'+i});
for(const o of s.all('SELECT id FROM orders ORDER BY id LIMIT 2'))s.applyRefund(buyer,{order_id:o.id,type:'refund',quantity:1,reason:'独立QA售后样本'});
s.settingsUpdate(admin,{product_review:true});
for(let i=0;i<3;i++)s.saveProduct(merchant,{title:'待审样本'+i,category_id:4,price:10,shipping:0,stock:1,description:'独立QA待审核商品'});
for(let i=0;i<14;i++)s.run('INSERT INTO offers(user_id,category_id,title,description,price,quantity,image,created_at) VALUES(?,?,?,?,?,?,?,?)',4,4,['手冲咖啡套装','陶瓷茶具','阅读台灯','便携音箱','通勤双肩包'][(i+2)%5],'独立QA收购资料',15000+i*1000,1,'',new Date().toISOString());
const batch=s.batchCreate(admin,{name:'十月好物收购',budget:50000,price_cap:1000,manual:true,source:'new'});
for(const a of s.all('SELECT id FROM acquisitions ORDER BY id LIMIT 14')){s.acquisitionAction(admin,a.id,{action:'verify'});if(a.id%3){s.acquisitionAction(owner,a.id,{action:'confirm'});if(a.id%4===0)s.acquisitionAction(admin,a.id,{action:'accept'});}}
s.run('INSERT INTO offers(user_id,category_id,title,description,price,quantity,created_at) VALUES(?,?,?,?,?,?,?)',4,4,'新提交的出让申请','待平台受理的独立QA物品',13200,1,new Date().toISOString());
const port=Number(process.env.PORT||3031);app.server.listen(port,'127.0.0.1',()=>console.log(`V3独立QA：http://127.0.0.1:${port}，内存数据，退出即丢弃。`));
process.on('SIGINT',()=>app.server.close(()=>{app.db.close();rmSync(folder,{recursive:true,force:true});process.exit(0);}));
