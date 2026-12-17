// Password-based encryption with Web Crypto: PBKDF2-SHA256 -> AES-256-GCM.
// Used at build time (Node's global crypto.subtle) and in the browser (unlock screen).

export const VAULT_ITERATIONS = 600000; // OWASP 2023 guidance for PBKDF2-SHA256
const VAULT_AAD = 'ppl-tracker/watch/v1';

function b64(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(str) {
  const s = atob(str);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

async function vaultKey(password, salt, iterations) {
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) throw new Error('NO_CRYPTO');
  const base = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// Returns { v, kdf, iter, salt, iv, ct } (base64 fields). salt/iv are random unless given.
export async function sealJSON(password, value, opts = {}) {
  const iterations = opts.iterations || VAULT_ITERATIONS;
  const salt = opts.salt || globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = opts.iv || globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await vaultKey(password, salt, iterations);
  const ct = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(VAULT_AAD) },
    key, new TextEncoder().encode(JSON.stringify(value)));
  return { v: 1, kdf: 'PBKDF2-SHA256', iter: iterations, salt: b64(salt), iv: b64(iv), ct: b64(ct) };
}

// Throws Error('BAD_PASSWORD') if the password is wrong or the data was tampered with.
export async function openJSON(password, vault) {
  const key = await vaultKey(password, unb64(vault.salt), vault.iter);
  let plain;
  try {
    plain = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: unb64(vault.iv), additionalData: new TextEncoder().encode(VAULT_AAD) },
      key, unb64(vault.ct));
  } catch {
    throw new Error('BAD_PASSWORD');
  }
  return JSON.parse(new TextDecoder().decode(plain));
}

export function vaultId(vault) {
  return `${vault.v}.${vault.iter}.${vault.salt}.${vault.ct.slice(0, 16)}`;
}
