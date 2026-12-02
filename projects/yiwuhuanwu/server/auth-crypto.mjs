import {randomBytes,createHash,scrypt,scryptSync,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';

const derive=promisify(scrypt),options={N:32768,r:8,p:3,maxmem:64*1024*1024};
const dummySalt=randomBytes(16).toString('hex');
const dummy=`scrypt-v1$${dummySalt}$${scryptSync(randomBytes(32),dummySalt,32,options).toString('hex')}`;
export const AUTH_ERROR='操作未完成，请检查填写信息或稍后再试。';
export const normalizeEmail=value=>typeof value==='string'?value.trim().toLowerCase():'';
export const validEmail=value=>value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const validPassword=value=>typeof value==='string'&&value.length>=8&&value.length<=128;
export async function hashLoginPassword(password){
  const salt=randomBytes(16).toString('hex');
  return `scrypt-v1$${salt}$${(await derive(password,salt,32,options)).toString('hex')}`;
}
export async function verifyLoginPassword(password,stored){
  const value=String(stored||''),modern=/^scrypt-v1\$[a-f0-9]{32}\$[a-f0-9]{64}$/.test(value),legacy=/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(value);
  const currentParts=(modern?value:dummy).split('$'),oldParts=legacy?value.split(':'):[dummySalt,'0'.repeat(64)];
  const input=String(password||'').slice(0,128);
  // 新账号、旧账号和不存在账号均执行同样两组参数的派生，避免明显的快速失败分支。
  const [currentHash,oldHash]=await Promise.all([derive(input,currentParts[1],32,options),derive(input,oldParts[0],32,{N:16384,r:8,p:1,maxmem:64*1024*1024})]);
  const currentMatches=timingSafeEqual(Buffer.from(currentParts[2],'hex'),currentHash),oldMatches=timingSafeEqual(Buffer.from(oldParts[1],'hex'),oldHash);
  return modern?currentMatches:legacy?oldMatches:false;
}
export function recoveryDigest(key){return createHash('sha256').update('yiwu-recovery-v1\0').update(String(key||'').trim()).digest('hex');}
export function newRecoveryKey(){const key='YW-'+randomBytes(32).toString('base64url');return{key,hash:recoveryDigest(key)};}
export function recoveryMatches(key,stored){
  const actual=Buffer.from(recoveryDigest(key),'hex'),expected=Buffer.from(/^[a-f0-9]{64}$/.test(stored||'')?stored:'0'.repeat(64),'hex');
  return timingSafeEqual(actual,expected)&&/^YW-[A-Za-z0-9_-]{43}$/.test(String(key||'').trim())&&!!stored;
}
