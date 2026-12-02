import{createApp}from'vue';import Workspace from'./Workspace.vue';import'./workspace.css';
export function mountERPWorkspace(element,context){const app=createApp(Workspace,{context});app.mount(element);return()=>app.unmount();}
