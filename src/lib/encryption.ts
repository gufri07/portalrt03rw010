import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

// Get encryption key and ensure it's exactly 32 bytes
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY || 'default-encryption-key-32-chars!!';
  // Create a 32-byte buffer, padding or truncating as needed
  const buffer = Buffer.alloc(32);
  Buffer.from(key, 'utf-8').copy(buffer, 0, 0, Math.min(key.length, 32));
  return buffer;
}

const KEY = getEncryptionKey();

/**
 * Encrypt a string using AES-256-CBC
 */
export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Decrypt a string encrypted with AES-256-CBC
 */
export function decrypt(encryptedText: string): string {
  try {
    const parts = encryptedText.split(':');
    if (parts.length !== 2) {
      return encryptedText; // Return as-is if not encrypted format
    }
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch {
    return encryptedText; // Return as-is if decryption fails
  }
}

/**
 * Validate NIK format (16 digits)
 */
export function validateNIK(nik: string): boolean {
  return /^\d{16}$/.test(nik);
}

/**
 * Validate phone number format
 */
export function validatePhone(phone: string): boolean {
  return /^(\+62|62|0)8[1-9][0-9]{7,10}$/.test(phone.replace(/\s|-/g, ''));
}
