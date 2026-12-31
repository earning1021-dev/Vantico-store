// On-device Fingerprint / Biometric lock (WebAuthn) + SHA-256 PIN backup.
// Note: True write authorization is always enforced on the server by Firestore security rules.

const CRED_STORAGE_KEY = 'vantico_owner_passkey_id_v1';
const PIN_HASH_KEY = 'vantico_owner_pin_hash_v1';
const PIN_SALT_KEY = 'vantico_owner_pin_salt_v1';

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8Array(base64url: string): Uint8Array {
  const padded = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function isWebAuthnAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.PublicKeyCredential !== 'undefined' &&
    typeof navigator.credentials !== 'undefined'
  );
}

export async function isPlatformBiometricSupported(): Promise<boolean> {
  if (!isWebAuthnAvailable()) return false;
  try {
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function hasRegisteredFingerprint(): boolean {
  try {
    return Boolean(window.localStorage.getItem(CRED_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function hasRegisteredPin(): boolean {
  try {
    return Boolean(
      window.localStorage.getItem(PIN_HASH_KEY) &&
        window.localStorage.getItem(PIN_SALT_KEY),
    );
  } catch {
    return false;
  }
}

export async function registerFingerprint(userEmail: string): Promise<{ ok: boolean; error?: string }> {
  if (!isWebAuthnAvailable()) {
    return {
      ok: false,
      error: 'Fingerprint unlock is not supported in this browser. Please set a backup PIN instead.',
    };
  }

  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userId = new TextEncoder().encode(userEmail || 'vantico-owner');

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'VANTICO Owner Studio',
        },
        user: {
          id: userId,
          name: userEmail || 'owner@vantico',
          displayName: 'VANTICO Owner',
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' }, // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return { ok: false, error: 'Fingerprint registration was cancelled.' };
    }

    const encodedId = bufferToBase64Url(credential.rawId);
    window.localStorage.setItem(CRED_STORAGE_KEY, encodedId);
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.toLowerCase().includes('permission') || message.toLowerCase().includes('iframe') || message.toLowerCase().includes('not allowed')) {
      return {
        ok: false,
        error: 'Your browser blocked fingerprint inside the preview frame. Open the app directly on Android Chrome over HTTPS to use fingerprint, or use your Owner PIN here.',
      };
    }
    return {
      ok: false,
      error: 'Could not register fingerprint on this device. You can set a backup PIN instead.',
    };
  }
}

export async function verifyFingerprint(): Promise<{ ok: boolean; error?: string }> {
  const storedId = window.localStorage.getItem(CRED_STORAGE_KEY);
  if (!storedId) {
    return { ok: false, error: 'No fingerprint is registered on this device yet.' };
  }
  if (!isWebAuthnAvailable()) {
    return { ok: false, error: 'Fingerprint unlock is unavailable here. Use your Owner PIN instead.' };
  }

  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const idBytes = base64UrlToUint8Array(storedId);
    const idBuffer = idBytes.buffer.slice(idBytes.byteOffset, idBytes.byteOffset + idBytes.byteLength) as ArrayBuffer;

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: 'public-key',
            id: idBuffer,
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    });

    if (!assertion) {
      return { ok: false, error: 'Fingerprint check cancelled.' };
    }
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.toLowerCase().includes('not allowed') || message.toLowerCase().includes('permission')) {
      return {
        ok: false,
        error: 'Fingerprint prompt was cancelled or blocked in this preview window. Use your Owner PIN to unlock.',
      };
    }
    return { ok: false, error: 'Fingerprint verification failed. Try again or use your Owner PIN.' };
  }
}

async function hashPin(pin: string, saltHex: string): Promise<string> {
  const data = new TextEncoder().encode(`${saltHex}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function saveOwnerPin(pin: string): Promise<void> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = Array.from(saltBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const hashed = await hashPin(pin, saltHex);
  window.localStorage.setItem(PIN_SALT_KEY, saltHex);
  window.localStorage.setItem(PIN_HASH_KEY, hashed);
}

export async function verifyOwnerPin(pin: string): Promise<boolean> {
  const saltHex = window.localStorage.getItem(PIN_SALT_KEY);
  const storedHash = window.localStorage.getItem(PIN_HASH_KEY);
  if (!saltHex || !storedHash) return false;
  const computed = await hashPin(pin, saltHex);
  return computed === storedHash;
}

export function clearBiometricLock(): void {
  window.localStorage.removeItem(CRED_STORAGE_KEY);
  window.localStorage.removeItem(PIN_HASH_KEY);
  window.localStorage.removeItem(PIN_SALT_KEY);
}
