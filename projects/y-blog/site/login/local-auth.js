/* Browser-only accounts. These credentials never create a backend or owner session. */
(function exposeLocalAuth(global) {
  'use strict';

  const ACCOUNT_KEY = 'tiannan.blog.local-auth.accounts.v1';
  const SESSION_KEY = 'tiannan.blog.local-auth.session.v1';
  const SESSION_REVISION_KEY = 'tiannan.blog.local-auth.session-revision.v1';
  const LEASE_KEY = 'tiannan.blog.local-auth.registration-lock.v1';
  const LOCK_NAME = 'tiannan.blog.local-auth.registration.v1';
  const VERSION = 1;
  const ITERATIONS = 600000;
  const LEASE_MS = 15000;
  let registrationQueue = Promise.resolve();

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function storageError(error, session) {
    const subject = session ? '登录状态' : '本机账号';
    if (error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
      return fail('STORAGE_FULL', `浏览器存储空间不足，${subject}未能保存。请腾出空间后重试。`);
    }
    return fail('STORAGE_UNAVAILABLE', `浏览器无法读写${subject}。请允许此站点使用本地存储后重试。`);
  }

  function readStorage(key, session = false) {
    try {
      const storage = session ? global.sessionStorage : global.localStorage;
      return storage.getItem(key);
    } catch (error) {
      throw storageError(error, session);
    }
  }

  function writeStorage(key, value, session = false) {
    try {
      const storage = session ? global.sessionStorage : global.localStorage;
      storage.setItem(key, value);
      if (storage.getItem(key) !== value) {
        throw fail('STORAGE_WRITE_FAILED', '浏览器未能保留写入的数据。');
      }
    } catch (error) {
      if (error && error.code === 'STORAGE_WRITE_FAILED') throw error;
      throw storageError(error, session);
    }
  }

  function secureCrypto() {
    if (global.isSecureContext !== true || !global.crypto || !global.crypto.subtle || !global.crypto.getRandomValues) {
      throw fail('SECURE_CONTEXT_REQUIRED', '本机账号需要安全环境。请使用 HTTPS 或 localhost 地址打开页面。');
    }
    return global.crypto;
  }

  function phoneCandidate(value) {
    return typeof value === 'string' ? value.replace(/[\s-]/g, '').replace(/^\+86/, '') : '';
  }

  function registrationPhone(value) {
    const phone = phoneCandidate(value);
    if (!/^1[3-9][0-9]{9}$/.test(phone)) {
      throw fail('USERNAME_INVALID', '请输入中国大陆11位手机号，可使用 +86、空格或短横线。');
    }
    return phone;
  }

  function usernameValue(value) {
    const phone = phoneCandidate(value);
    if (/^1[3-9][0-9]{9}$/.test(phone)) return phone;
    // Older non-phone accounts retain their original login/recovery credentials.
    if (typeof value !== 'string' || !/^[A-Za-z0-9_]{4,24}$/.test(value.trim())) {
      throw fail('USERNAME_INVALID', '请输入手机号，或注册过的原账号。');
    }
    return value.trim().toLowerCase();
  }

  function nicknameValue(value) {
    if (typeof value !== 'string') throw fail('NICKNAME_INVALID', '昵称须为 1–20 个字。');
    const nickname = value.trim();
    if (Array.from(nickname).length < 1 || Array.from(nickname).length > 20) {
      throw fail('NICKNAME_INVALID', '昵称须为 1–20 个字。');
    }
    return nickname;
  }

  const nicknameKey = value => value.trim().normalize('NFKC').toLowerCase();

  function assertRegistrationAvailable(accounts, username, nickname) {
    if (accounts.some(account => account.username === username)) {
      throw fail('USERNAME_TAKEN', '这个手机号已经注册，请直接登录或找回密码。');
    }
    const key = nicknameKey(nickname);
    if (accounts.some(account => nicknameKey(account.nickname) === key)) {
      throw fail('NICKNAME_TAKEN', '这个昵称已经有人使用，请换一个昵称。');
    }
  }

  function passwordValue(value) {
    if (typeof value !== 'string' || Array.from(value).length < 8 || Array.from(value).length > 128) {
      throw fail('PASSWORD_INVALID', '密码须为 8–128 个字符，可包含空格和中文。');
    }
    // Deliberately do not trim or Unicode-normalize a password.
    return value;
  }

  function base64(bytes) {
    return global.btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  }

  function fromBase64(value, length) {
    try {
      if (typeof value !== 'string') throw new Error();
      const bytes = Uint8Array.from(global.atob(value), char => char.charCodeAt(0));
      if (bytes.length !== length || base64(bytes) !== value) throw new Error();
      return bytes;
    } catch (_) {
      throw fail('ACCOUNT_DATA_INVALID', '本机账号数据已损坏，无法继续验证。请先保留现有数据。');
    }
  }

  function identity(record) {
    return { id: record.id, username: record.username, nickname: record.nickname, createdAt: record.createdAt };
  }

  function validIdentity(record) {
    return record && typeof record === 'object'
      && typeof record.id === 'string' && /^[a-f0-9-]{36}$/.test(record.id)
      && typeof record.username === 'string' && /^[a-z0-9_]{4,24}$/.test(record.username)
      && typeof record.nickname === 'string' && record.nickname === record.nickname.trim()
      && Array.from(record.nickname).length >= 1 && Array.from(record.nickname).length <= 20
      && typeof record.createdAt === 'string' && Number.isFinite(Date.parse(record.createdAt));
  }

  function library() {
    const raw = readStorage(ACCOUNT_KEY);
    if (raw === null) return { raw, data: { version: VERSION, accounts: [] } };
    let data;
    try { data = JSON.parse(raw); } catch (_) {
      throw fail('ACCOUNT_DATA_INVALID', '本机账号数据已损坏，无法读取。请先保留现有数据。');
    }
    if (!data || data.version !== VERSION) {
      throw fail('ACCOUNT_VERSION_UNSUPPORTED', '本机账号数据版本不受支持，请使用兼容的登录页面。');
    }
    if (!Array.isArray(data.accounts)) {
      throw fail('ACCOUNT_DATA_INVALID', '本机账号数据格式不正确，无法继续操作。');
    }
    const names = new Set();
    const ids = new Set();
    for (const account of data.accounts) {
      const credential = account && account.credential;
      if (!validIdentity(account) || names.has(account.username) || ids.has(account.id)
        || !credential || credential.version !== VERSION || credential.algorithm !== 'PBKDF2'
        || credential.hash !== 'SHA-256' || credential.iterations !== ITERATIONS) {
        throw fail('ACCOUNT_DATA_INVALID', '本机账号数据格式不正确，无法继续验证。');
      }
      fromBase64(credential.salt, 16);
      fromBase64(credential.digest, 32);
      if (account.credentialRevision !== undefined && (typeof account.credentialRevision !== 'string' || !/^[a-f0-9-]{36}$/.test(account.credentialRevision))) {
        throw fail('ACCOUNT_DATA_INVALID', '本机账号数据格式不正确，无法继续验证。');
      }
      if (account.recovery !== undefined) {
        const recovery = account.recovery;
        if (!recovery || recovery.version !== VERSION || recovery.algorithm !== 'PBKDF2' || recovery.hash !== 'SHA-256' || recovery.iterations !== ITERATIONS) {
          throw fail('ACCOUNT_DATA_INVALID', '本机恢复资料已损坏，请先保留现有数据。');
        }
        fromBase64(recovery.salt, 16);
        fromBase64(recovery.digest, 32);
      }
      names.add(account.username);
      ids.add(account.id);
    }
    return { raw, data };
  }

  function randomId() {
    const bytes = secureCrypto().getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  async function derive(password, salt) {
    const crypto = secureCrypto();
    try {
      const bytes = new global.TextEncoder().encode(password);
      let key;
      try { key = await crypto.subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveBits']); }
      finally { bytes.fill(0); }
      return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, key, 256));
    } catch (_) {
      throw fail('CRYPTO_FAILED', '浏览器未能完成密码验证运算，请稍后重试或更新浏览器。');
    }
  }

  function sameBytes(left, right) {
    let difference = left.length ^ right.length;
    for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index];
    return difference === 0;
  }

  function readLease() {
    const raw = readStorage(LEASE_KEY);
    if (!raw) return null;
    try {
      const value = JSON.parse(raw);
      return value && typeof value.owner === 'string' && Number.isFinite(value.expiresAt) ? value : null;
    } catch (_) { return null; }
  }

  const pause = milliseconds => new Promise(resolve => global.setTimeout(resolve, milliseconds));

  async function withStorageLease(operation) {
    // Cooperative fallback for browsers without Web Locks. Recheck ownership and
    // the library snapshot before committing; localStorage itself is not a CAS API.
    const owner = randomId();
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      const current = readLease();
      if (!current || current.expiresAt <= Date.now()) {
        writeStorage(LEASE_KEY, JSON.stringify({ owner, expiresAt: Date.now() + LEASE_MS }));
        await pause(65);
        if (readLease()?.owner === owner) {
          let lost = false;
          const assertOwned = () => {
            const lease = readLease();
            if (lost || !lease || lease.owner !== owner || lease.expiresAt <= Date.now()) {
              throw fail('AUTH_CONFLICT', '另一页面正在更新本机账号，请稍后重试。');
            }
          };
          const heartbeat = global.setInterval(() => {
            try {
              assertOwned();
              writeStorage(LEASE_KEY, JSON.stringify({ owner, expiresAt: Date.now() + LEASE_MS }));
            } catch (_) { lost = true; }
          }, 4000);
          try { return await operation(assertOwned); }
          finally {
            global.clearInterval(heartbeat);
            try {
              if (readLease()?.owner === owner) global.localStorage.removeItem(LEASE_KEY);
            } catch (_) { /* Advisory lease cleanup is best effort; it expires. */ }
          }
        }
      }
      await pause(75);
    }
    throw fail('AUTH_BUSY', '另一页面正在处理本机账号，请稍后再试。');
  }

  function withRegistrationLock(operation) {
    const pending = registrationQueue.then(async () => {
      let locks;
      try { locks = global.navigator && global.navigator.locks; } catch (_) { /* Use the cooperative fallback. */ }
      if (locks && typeof locks.request === 'function') {
        let entered = false;
        try {
          return await locks.request(LOCK_NAME, { mode: 'exclusive' }, () => {
            entered = true;
            return operation(() => {});
          });
        } catch (error) {
          if (entered) throw error;
          // A browser may expose Web Locks but disallow them in this context.
        }
      }
      return withStorageLease(operation);
    });
    registrationQueue = pending.catch(() => {});
    return pending;
  }

  async function recoveryCredential() {
    const bytes = secureCrypto().getRandomValues(new Uint8Array(20));
    const plain = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
    bytes.fill(0);
    const salt = secureCrypto().getRandomValues(new Uint8Array(16));
    const digest = await derive(plain, salt);
    return {
      code: plain.match(/.{4}/g).join('-'),
      credential: { version: VERSION, algorithm: 'PBKDF2', hash: 'SHA-256', iterations: ITERATIONS, salt: base64(salt), digest: base64(digest) }
    };
  }

  function recoveryValue(value) {
    const code = typeof value === 'string' ? value.replace(/[\s-]/g, '').toUpperCase() : '';
    if (!/^[A-F0-9]{40}$/.test(code)) throw fail('RECOVERY_INVALID', '账号或恢复码不正确，请核对保存的恢复码。');
    return code;
  }

  async function createAccount(input = {}, includeRecovery = false) {
    const username = registrationPhone(input && input.username);
    const nickname = nicknameValue(input && input.nickname);
    const password = passwordValue(input && input.password);
    const crypto = secureCrypto();
    return withRegistrationLock(async assertOwned => {
      assertRegistrationAvailable(library().data.accounts, username, nickname);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const digest = await derive(password, salt);
      const recovery = includeRecovery ? await recoveryCredential() : null;
      assertOwned();
      const snapshot = library();
      assertRegistrationAvailable(snapshot.data.accounts, username, nickname);
      const account = {
        id: randomId(), username, nickname, createdAt: new Date().toISOString(),
        credentialRevision: randomId(),
        credential: { version: VERSION, algorithm: 'PBKDF2', hash: 'SHA-256', iterations: ITERATIONS, salt: base64(salt), digest: base64(digest) },
        ...(recovery ? { recovery: recovery.credential } : {})
      };
      assertOwned();
      if (readStorage(ACCOUNT_KEY) !== snapshot.raw) throw fail('AUTH_CONFLICT', '本机账号刚被其他页面更新，请重试注册。');
      writeStorage(ACCOUNT_KEY, JSON.stringify({ version: VERSION, accounts: [...snapshot.data.accounts, account] }));
      return includeRecovery ? { account: identity(account), recoveryCode: recovery.code } : identity(account);
    });
  }

  const register = input => createAccount(input, false);
  const registerWithRecovery = input => createAccount(input, true);

  async function login(input = {}) {
    const username = usernameValue(input && input.username);
    const password = passwordValue(input && input.password);
    secureCrypto();
    return withRegistrationLock(async () => {
      const account = library().data.accounts.find(candidate => candidate.username === username);
      if (!account) throw fail('INVALID_CREDENTIALS', '账号或密码不正确。');
      const digest = await derive(password, fromBase64(account.credential.salt, 16));
      if (!sameBytes(digest, fromBase64(account.credential.digest, 32))) {
        throw fail('INVALID_CREDENTIALS', '账号或密码不正确。');
      }
      const session = { id: account.id, username: account.username, nickname: account.nickname, createdAt: new Date().toISOString() };
      writeStorage(SESSION_REVISION_KEY, account.credentialRevision || account.createdAt, true);
      writeStorage(SESSION_KEY, JSON.stringify(session), true);
      return identity(session);
    });
  }

  function getSession() {
    const raw = readStorage(SESSION_KEY, true);
    if (raw === null) return null;
    let value;
    try { value = JSON.parse(raw); } catch (_) {
      throw fail('SESSION_DATA_INVALID', '本机登录状态已损坏，请退出后重新登录。');
    }
    if (!validIdentity(value) || Object.keys(value).length !== 4) {
      throw fail('SESSION_DATA_INVALID', '本机登录状态格式不正确，请退出后重新登录。');
    }
    const account = library().data.accounts.find(candidate => candidate.id === value.id && candidate.username === value.username);
    if (!account || readStorage(SESSION_REVISION_KEY, true) !== (account.credentialRevision || account.createdAt)) {
      logout();
      return null;
    }
    return identity(value);
  }

  function logout() {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
      global.sessionStorage.removeItem(SESSION_REVISION_KEY);
      if (global.sessionStorage.getItem(SESSION_KEY) !== null) throw fail('STORAGE_WRITE_FAILED', '浏览器未能清除本机登录状态，请重试。');
    } catch (error) {
      if (error && error.code === 'STORAGE_WRITE_FAILED') throw error;
      throw storageError(error, true);
    }
    return true;
  }

  function peekAccount(value) {
    const username = usernameValue(value);
    const account = library().data.accounts.find(candidate => candidate.username === username);
    return account ? { username: account.username, nickname: account.nickname } : null;
  }

  async function createRecoveryCode(input = {}) {
    const username = usernameValue(input.username);
    const password = passwordValue(input.password);
    secureCrypto();
    return withRegistrationLock(async assertOwned => {
      const snapshot = library();
      const account = snapshot.data.accounts.find(candidate => candidate.username === username);
      if (!account) throw fail('INVALID_CREDENTIALS', '账号或密码不正确。');
      const digest = await derive(password, fromBase64(account.credential.salt, 16));
      if (!sameBytes(digest, fromBase64(account.credential.digest, 32))) throw fail('INVALID_CREDENTIALS', '账号或密码不正确。');
      const recovery = await recoveryCredential();
      assertOwned();
      if (readStorage(ACCOUNT_KEY) !== snapshot.raw) throw fail('AUTH_CONFLICT', '本机账号刚被其他页面更新，请重试。');
      account.recovery = recovery.credential;
      writeStorage(ACCOUNT_KEY, JSON.stringify(snapshot.data));
      return { account: identity(account), recoveryCode: recovery.code };
    });
  }

  async function resetPassword(input = {}) {
    const username = usernameValue(input.username);
    const recoveryCode = recoveryValue(input.recoveryCode);
    const newPassword = passwordValue(input.newPassword);
    const crypto = secureCrypto();
    return withRegistrationLock(async assertOwned => {
      const snapshot = library();
      const account = snapshot.data.accounts.find(candidate => candidate.username === username);
      if (!account || !account.recovery) throw fail('RECOVERY_INVALID', '账号或恢复码不正确，请核对保存的恢复码。');
      const supplied = await derive(recoveryCode, fromBase64(account.recovery.salt, 16));
      if (!sameBytes(supplied, fromBase64(account.recovery.digest, 32))) throw fail('RECOVERY_INVALID', '账号或恢复码不正确，请核对保存的恢复码。');
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const digest = await derive(newPassword, salt);
      const nextRecovery = await recoveryCredential();
      assertOwned();
      if (readStorage(ACCOUNT_KEY) !== snapshot.raw) throw fail('AUTH_CONFLICT', '本机账号刚被其他页面更新，请重试。');
      account.credential = { version: VERSION, algorithm: 'PBKDF2', hash: 'SHA-256', iterations: ITERATIONS, salt: base64(salt), digest: base64(digest) };
      account.credentialRevision = randomId();
      account.recovery = nextRecovery.credential;
      writeStorage(ACCOUNT_KEY, JSON.stringify(snapshot.data));
      // Other tabs invalidate their session at the next getSession() call by revision.
      // Cleanup in this tab is best effort: the changed revision already revokes it.
      try { logout(); } catch (_) { /* Session no longer matches the new revision. */ }
      return { account: identity(account), recoveryCode: nextRecovery.code };
    });
  }

  global.BlogLocalAuth = Object.freeze({ register, registerWithRecovery, login, getSession, logout, peekAccount, createRecoveryCode, resetPassword });
})(window);
