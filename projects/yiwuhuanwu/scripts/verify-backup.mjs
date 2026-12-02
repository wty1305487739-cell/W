import { readdirSync,mkdtempSync,copyFileSync,readFileSync,writeFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const names=readdirSync('backups').sort();if(!names.length)throw Error('请先执行备份');
const source=join('backups',names.at(-1)),target=mkdtempSync(join(tmpdir(),'yiwu-restore-'));
try{copyFileSync(join(source,'app.sqlite'),join(target,'app.sqlite'));const db=new DatabaseSync(join(target,'app.sqlite'));
 const result={scope:'备份副本复制到临时目录后实际打开和读取；未做生产环境切换',backup:source,integrity:db.prepare('PRAGMA quick_check').get().quick_check,users:db.prepare('SELECT COUNT(*) AS n FROM users').get().n,ledger_rows:db.prepare('SELECT COUNT(*) AS n FROM ledger').get().n,recipient_key_matches:readFileSync(join(source,'recipient.key')).equals(readFileSync('data/recipient.key'))};
 db.close();writeFileSync('docs/阶段交付/证据/备份副本验证.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{rmSync(target,{recursive:true,force:true});}
