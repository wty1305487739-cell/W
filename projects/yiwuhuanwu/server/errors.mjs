export class BusinessError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
// This error may only be raised after a password and portal identity were verified.
export class AccountBannedError extends BusinessError { constructor(reason) { super(`账号已被平台封禁。封禁原因：${reason||'历史记录未填写，请联系平台核对'}`,403); } }
export function must(condition, message, status = 400) { if (!condition) throw new BusinessError(message, status); }
