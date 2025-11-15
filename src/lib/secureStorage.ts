/**
 * Secure Storage Utility
 * Provides encryption/decryption for localStorage data using Web Crypto API
 * Uses AES-GCM encryption with PBKDF2 key derivation
 */

const ENCRYPTION_ALGORITHM = "AES-GCM";
const KEY_DERIVATION_ALGORITHM = "PBKDF2";
const ITERATIONS = 100000; // PBKDF2 iterations for key derivation
const SALT_KEY = "__app_salt__";
const ENCRYPTED_DATA_PREFIX = "enc:"; // Prefix to identify encrypted data

/**
 * Error types for better error handling
 */
export class EncryptionError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "EncryptionError";
  }
}

export class DecryptionError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "DecryptionError";
  }
}

/**
 * Generate a cryptographically secure random salt
 * Returns base64 encoded string for storage
 */
function generateSalt(): string {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return btoa(String.fromCharCode(...salt));
}

/**
 * Get or create the application salt
 * Salt is stored in localStorage separately from encrypted data
 */
function getOrCreateSalt(): string {
  try {
    let salt = localStorage.getItem(SALT_KEY);
    if (!salt) {
      salt = generateSalt();
      localStorage.setItem(SALT_KEY, salt);
    }
    return salt;
  } catch (error) {
    throw new EncryptionError("Failed to get or create salt", error);
  }
}

/**
 * Derive an encryption key from the salt using PBKDF2
 * Uses a fixed passphrase combined with the salt
 */
async function deriveKey(salt: string): Promise<CryptoKey> {
  try {
    // Convert salt from base64
    const saltBuffer = Uint8Array.from(atob(salt), (c) => c.charCodeAt(0));

    // Fixed passphrase - in a real app, this could be user-specific
    // For now, we use a fixed value that's unique per browser/device
    const passphrase = `my-money-flow-${navigator.userAgent}-${salt.substring(0, 8)}`;
    const encoder = new TextEncoder();
    const passphraseBuffer = encoder.encode(passphrase);

    // Import the passphrase as a key
    const baseKey = await crypto.subtle.importKey(
      "raw",
      passphraseBuffer,
      KEY_DERIVATION_ALGORITHM,
      false,
      ["deriveBits", "deriveKey"]
    );

    // Derive the actual encryption key
    const key = await crypto.subtle.deriveKey(
      {
        name: KEY_DERIVATION_ALGORITHM,
        salt: saltBuffer,
        iterations: ITERATIONS,
        hash: "SHA-256",
      },
      baseKey,
      { name: ENCRYPTION_ALGORITHM, length: 256 },
      false,
      ["encrypt", "decrypt"]
    );

    return key;
  } catch (error) {
    throw new EncryptionError("Failed to derive encryption key", error);
  }
}

/**
 * Encrypt data using AES-GCM
 * @param data - Plain text data to encrypt
 * @returns Encrypted data as base64 string with prefix
 */
export async function encryptData(data: string): Promise<string> {
  try {
    // Get salt and derive key
    const salt = getOrCreateSalt();
    const key = await deriveKey(salt);

    // Generate a random IV (Initialization Vector)
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);

    // Encode the data
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);

    // Encrypt the data
    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: ENCRYPTION_ALGORITHM,
        iv: iv,
      },
      key,
      dataBuffer
    );

    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encryptedBuffer.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(encryptedBuffer), iv.length);

    // Convert to base64 and add prefix
    const base64 = btoa(String.fromCharCode(...combined));
    return ENCRYPTED_DATA_PREFIX + base64;
  } catch (error) {
    throw new EncryptionError("Failed to encrypt data", error);
  }
}

/**
 * Decrypt data using AES-GCM
 * @param encryptedData - Encrypted data as base64 string with prefix
 * @returns Decrypted plain text data
 */
export async function decryptData(encryptedData: string): Promise<string> {
  try {
    // Check if data is actually encrypted
    if (!encryptedData.startsWith(ENCRYPTED_DATA_PREFIX)) {
      throw new DecryptionError("Data is not encrypted (missing prefix)");
    }

    // Remove prefix and decode from base64
    const base64 = encryptedData.substring(ENCRYPTED_DATA_PREFIX.length);
    const combined = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

    // Extract IV and encrypted data
    const iv = combined.slice(0, 12);
    const encryptedBuffer = combined.slice(12);

    // Get salt and derive key
    const salt = getOrCreateSalt();
    const key = await deriveKey(salt);

    // Decrypt the data
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: ENCRYPTION_ALGORITHM,
        iv: iv,
      },
      key,
      encryptedBuffer
    );

    // Decode the decrypted data
    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  } catch (error) {
    if (error instanceof DecryptionError) {
      throw error;
    }
    throw new DecryptionError("Failed to decrypt data", error);
  }
}

/**
 * Check if data is encrypted
 */
export function isEncrypted(data: string | null): boolean {
  return data !== null && data.startsWith(ENCRYPTED_DATA_PREFIX);
}

/**
 * Securely store data in localStorage with encryption
 * @param key - localStorage key
 * @param data - Data to store (will be converted to JSON if object)
 */
export async function secureSetItem(
  key: string,
  data: unknown
): Promise<void> {
  try {
    const jsonData = JSON.stringify(data);
    const encrypted = await encryptData(jsonData);
    localStorage.setItem(key, encrypted);
  } catch (error) {
    console.error(`Failed to securely store ${key}:`, error);
    throw new EncryptionError(`Failed to store ${key}`, error);
  }
}

/**
 * Securely retrieve and decrypt data from localStorage
 * Handles backward compatibility with unencrypted data
 * @param key - localStorage key
 * @returns Decrypted and parsed data, or null if not found
 */
export async function secureGetItem<T = unknown>(key: string): Promise<T | null> {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) {
      return null;
    }

    // Check if data is encrypted
    if (isEncrypted(stored)) {
      // Decrypt and parse
      const decrypted = await decryptData(stored);
      return JSON.parse(decrypted) as T;
    } else {
      // Backward compatibility: handle unencrypted data
      console.warn(`Data for key "${key}" is not encrypted. Migrating to encrypted storage...`);

      // Parse the unencrypted data
      const parsed = JSON.parse(stored) as T;

      // Re-save it encrypted
      await secureSetItem(key, parsed);

      return parsed;
    }
  } catch (error) {
    console.error(`Failed to securely retrieve ${key}:`, error);
    // If decryption fails, try to parse as unencrypted (fallback)
    const stored = localStorage.getItem(key);
    if (stored && !isEncrypted(stored)) {
      try {
        return JSON.parse(stored) as T;
      } catch {
        // If parsing also fails, return null
        return null;
      }
    }
    return null;
  }
}

/**
 * Remove item from localStorage
 * @param key - localStorage key
 */
export function secureRemoveItem(key: string): void {
  localStorage.removeItem(key);
}

/**
 * Clear all encrypted data
 * WARNING: This will remove all localStorage data
 */
export function secureClear(): void {
  localStorage.clear();
}
