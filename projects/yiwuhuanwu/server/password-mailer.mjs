// V0.11.0历史接口已停用。当前按用户要求由ERP直接重置密码，不发送邮件。
import{BusinessError}from'./errors.mjs';
export function passwordMailer(){return{configured:()=>false,sendReset:async()=>{throw new BusinessError('邮件找回已停用，请在ERP直接重置密码',410);}};}
