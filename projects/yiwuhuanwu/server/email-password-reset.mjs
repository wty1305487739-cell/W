// V0.11.0历史接口已停用；保留导出以明确旧调用的停用状态，不再发送或消费邮件链接。
import{BusinessError}from'./errors.mjs';
export function emailPasswordReset(){const retired=async()=>{throw new BusinessError('邮件找回已停用，请在ERP直接重置密码',410);};return{send:retired,complete:retired};}
