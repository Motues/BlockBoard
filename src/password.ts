// 开发者密码的加盐哈希存储与校验。
// 用 Node 自带 crypto 的 scrypt，不引第三方依赖：
//   scrypt$<N>$<r>$<p>$<salt hex>$<key hex>
// 参数固定为 N=16384、r=8、p=1，盐 16 字节，派生 64 字节。
// 固定参数同时限制了校验时的内存开销：配置里被塞进一个畸形的 scrypt$ 串
// 也不会让一次校验吃掉过多内存。

import crypto from 'crypto';

export const PASSWORD_HASH_PREFIX = 'scrypt$';
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
// 128 * N * r 之上留一倍余量，避免 Node 默认 32MB 上限在边界上误伤
const SCRYPT_MAXMEM = 128 * SCRYPT_N * SCRYPT_R * 2;

interface ParsedPasswordHash {
  salt: Buffer;
  hash: Buffer;
}

function parsePasswordHash(stored: string): ParsedPasswordHash | null {
  const parts = stored.split('$');
  if (parts.length !== 6) return null;

  const [scheme, n, r, p, saltHex, hashHex] = parts;
  if (scheme !== 'scrypt') return null;
  if (Number(n) !== SCRYPT_N || Number(r) !== SCRYPT_R || Number(p) !== SCRYPT_P) return null;
  if (!/^[0-9a-f]{32}$/.test(saltHex) || !/^[0-9a-f]{128}$/.test(hashHex)) return null;

  return {
    salt: Buffer.from(saltHex, 'hex'),
    hash: Buffer.from(hashHex, 'hex')
  };
}

/** 值是不是已按哈希格式保存的密码（畸形 scrypt$ 串也按哈希处理，绝不再当明文哈希一遍） */
export function looksLikePasswordHash(value: string): boolean {
  return value.startsWith(PASSWORD_HASH_PREFIX);
}

/** 生成加盐 scrypt 哈希（同步版：启动时迁移配置用） */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(SALT_BYTES);
  const key = crypto.scryptSync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM
  });

  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${key.toString('hex')}`;
}

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LENGTH, {
      N: SCRYPT_N,
      r: SCRYPT_R,
      p: SCRYPT_P,
      maxmem: SCRYPT_MAXMEM
    }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

/** 校验明文密码与存储的哈希是否匹配（异步，登录时不阻塞事件循环） */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parsed = parsePasswordHash(stored);
  if (!parsed) return false;

  try {
    const key = await deriveKey(password, parsed.salt);
    if (key.length !== parsed.hash.length) return false;
    return crypto.timingSafeEqual(key, parsed.hash);
  } catch {
    return false;
  }
}
