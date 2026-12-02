// Deployment build only. Source entry pages remain available without APP_WEB_BUILD=1.
import {build} from 'vite';
import {resolve} from 'node:path';
await build({configFile:false,root:resolve('public'),base:'/app-ui/',publicDir:false,build:{outDir:resolve('public/app-ui'),emptyOutDir:true,cssCodeSplit:true,minify:true,rollupOptions:{input:{client:resolve('public/client/index.html'),merchant:resolve('public/merchant/index.html'),erp:resolve('public/erp/index.html')},external:id=>id==='/admin-ui/erp-workspace.js'}}});
