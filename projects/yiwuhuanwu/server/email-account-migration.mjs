// SQLite旧users.phone为NOT NULL，事务重建为可空字段，保留全部列、索引、ID与外键引用。
export function emailAccountMigration(db){
  if(!db.prepare('PRAGMA table_info(users)').all().find(c=>c.name==='phone')?.notnull)return;
  if(db.isTransaction)throw Error('邮箱账号迁移必须在数据库初始化时执行');
  const definition=db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get().sql;
  const schema=definition.replace(/^CREATE TABLE\s+(?:IF NOT EXISTS\s+)?(?:"users"|users)/i,'CREATE TABLE users_auth_migration').replace(/\bphone\s+TEXT\s+NOT\s+NULL\b/i,'phone TEXT');
  if(schema===definition||/\bphone\s+TEXT\s+NOT\s+NULL\b/i.test(schema))throw Error('邮箱账号迁移结构不匹配');
  const columns=db.prepare('PRAGMA table_info(users)').all().map(c=>'"'+c.name.replaceAll('"','""')+'"').join(',');
  const objects=db.prepare("SELECT sql FROM sqlite_master WHERE tbl_name='users' AND type IN ('index','trigger') AND sql IS NOT NULL").all();
  const foreignKeys=db.prepare('PRAGMA foreign_keys').get().foreign_keys;
  db.exec('PRAGMA foreign_keys=OFF; BEGIN IMMEDIATE');
  try{
    db.exec(schema);db.exec(`INSERT INTO users_auth_migration(${columns}) SELECT ${columns} FROM users; DROP TABLE users; ALTER TABLE users_auth_migration RENAME TO users;`);
    for(const row of objects)db.exec(row.sql);
    if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('邮箱账号迁移外键核对未通过');
    db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}finally{db.exec(`PRAGMA foreign_keys=${foreignKeys?'ON':'OFF'}`);}
}
