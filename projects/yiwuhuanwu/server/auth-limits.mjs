import {createHash} from 'node:crypto';
import {BusinessError} from './errors.mjs';
import {AUTH_ERROR} from './auth-crypto.mjs';

// SQLite计数跨进程共享、重启保留；先检查IP，再为未超限请求建立账号桶。
export function authLimits(s){
  const digest=value=>createHash('sha256').update(value).digest('hex');
  function consume(action,identity,ip){
    const config=s.config(),at=Date.now(),window=config.auth_window_minutes*60000;
    const accountLimit=action==='help-read'?config.auth_ip_limit:action==='register'?config.auth_register_limit:['recover','setup','admin-reset','password-change','identifiers','help-write','help-password'].includes(action)?config.auth_recovery_limit:config.auth_account_limit;
    const take=key=>s.one(`INSERT INTO auth_rate_limits(bucket,hits,expires_at) VALUES(?,1,?)
      ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN expires_at<=? THEN 1 ELSE hits+1 END,
      expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING hits,expires_at`,key,at+window,at,at);
    const blocked=s.tx(()=>{
      s.run('DELETE FROM auth_rate_limits WHERE bucket IN (SELECT bucket FROM auth_rate_limits WHERE expires_at<=? LIMIT 100)',at);
      const byIp=take(digest(`ip:${action}:${ip||'unknown'}`));
      if(byIp.hits>config.auth_ip_limit)return true;
      return take(digest(`account:${action}:${String(identity||'').slice(0,254).toLowerCase()}`)).hits>accountLimit;
    });
    if(blocked){const error=new BusinessError(AUTH_ERROR,429);error.retryAfter=Math.ceil(window/1000);throw error;}
  }
  return{consume};
}
