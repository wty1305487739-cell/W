import{categoryCatalog}from'../public/category-catalog.js';
export function ensureMarketplaceCategories(db){
 const fields=db.prepare('PRAGMA table_info(categories)').all();
 if(!fields.some(x=>x.name==='home_key'))db.exec("ALTER TABLE categories ADD COLUMN home_key TEXT NOT NULL DEFAULT ''");
 db.exec("CREATE UNIQUE INDEX IF NOT EXISTS categories_home_key ON categories(home_key) WHERE home_key<>''");
 db.exec('BEGIN IMMEDIATE');
 try{
  for(const [i,c]of categoryCatalog.entries()){
   if(db.prepare('SELECT id FROM categories WHERE home_key=?').get(c.key))continue;
   let root=db.prepare('SELECT id FROM categories WHERE parent_id IS NULL AND name=? ORDER BY id LIMIT 1').get(c.name);
   if(root)db.prepare('UPDATE categories SET home_key=? WHERE id=?').run(c.key,root.id);
   else root={id:Number(db.prepare('INSERT INTO categories(name,parent_id,sort,home_key) VALUES(?,NULL,?,?)').run(c.name,100+i,c.key).lastInsertRowid)};
   // 首次衔接旧的默认二级分类，只变父级，不改商品分类ID或交易记录。ERP后续调整不再覆盖。
   for(const[parent,name]of c.legacy||[]){const old=db.prepare('SELECT c.id FROM categories c JOIN categories p ON p.id=c.parent_id WHERE p.parent_id IS NULL AND p.name=? AND c.name=? ORDER BY c.id LIMIT 1').get(parent,name);if(old)db.prepare('UPDATE categories SET parent_id=? WHERE id=?').run(root.id,old.id);}
   for(const [j,name]of c.children.entries())if(!db.prepare('SELECT id FROM categories WHERE parent_id=? AND name=? LIMIT 1').get(root.id,name))db.prepare('INSERT INTO categories(name,parent_id,sort) VALUES(?,?,?)').run(name,root.id,j);
  }
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
}
