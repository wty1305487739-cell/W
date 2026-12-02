import{build}from'vite';import{readdirSync,readFileSync,writeFileSync}from'node:fs';import{gzipSync}from'node:zlib';
await build();for(const name of readdirSync('public/admin-ui'))if(/\.(js|css)$/.test(name))writeFileSync('public/admin-ui/'+name+'.gz',gzipSync(readFileSync('public/admin-ui/'+name),{level:9}));
