import crypto from "crypto";

// Environment variable for master encryption key
// In production, this should come from AWS KMS or similar
const ENCRYPTION_KEY = process.env.PHI_ENCRYPTION_KEY || "";
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;

// Derive a consistent key from the master key
function deriveKey(masterKey: string): Buffer {
  return crypto.scryptSync(masterKey, "hipaa-salt", KEY_LENGTH);
}

// Check if encryption is enabled
export function isEncryptionEnabled(): boolean {
  return ENCRYPTION_KEY.length >= 32;
}

// Encrypt a string value
export function encryptField(value: string): string {
  if (!value || !isEncryptionEnabled()) {
    return value; // Return as-is if encryption is disabled or value is empty
  }

  try {
    const key = deriveKey(ENCRYPTION_KEY);
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(value, "utf8", "hex");
    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag();

    // Format: iv:authTag:encryptedData
    return `enc:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
  } catch (error) {
    console.error("Encryption failed:", error);
    return value; // Return original on failure
  }
}

// Decrypt a string value
export function decryptField(encryptedValue: string): string {
  if (!encryptedValue || !encryptedValue.startsWith("enc:")) {
    return encryptedValue; // Return as-is if not encrypted
  }

  if (!isEncryptionEnabled()) {
    console.warn("Attempting to decrypt without encryption key");
    return encryptedValue;
  }

  try {
    const parts = encryptedValue.split(":");
    if (parts.length !== 4) {
      return encryptedValue; // Invalid format
    }

    const [, ivHex, authTagHex, encrypted] = parts;
    const key = deriveKey(ENCRYPTION_KEY);
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Decryption failed:", error);
    return encryptedValue; // Return original on failure
  }
}

// Encrypt an object's specified fields
export function encryptPHIFields<T extends Record<string, unknown>>(
  data: T,
  fields: (keyof T)[]
): T {
  if (!isEncryptionEnabled()) {
    return data;
  }

  const encrypted = { ...data };
  for (const field of fields) {
    if (typeof encrypted[field] === "string" && encrypted[field]) {
      (encrypted[field] as string) = encryptField(encrypted[field] as string);
    }
  }
  return encrypted;
}

// Decrypt an object's specified fields
export function decryptPHIFields<T extends Record<string, unknown>>(
  data: T,
  fields: (keyof T)[]
): T {
  if (!isEncryptionEnabled()) {
    return data;
  }

  const decrypted = { ...data };
  for (const field of fields) {
    if (typeof decrypted[field] === "string" && decrypted[field]) {
      (decrypted[field] as string) = decryptField(decrypted[field] as string);
    }
  }
  return decrypted;
}

// Hash a value (for consent document hashing)
export function hashValue(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

// Generate a hash for consent signing
export function generateConsentHash(
  consentContent: string,
  patientName: string,
  signatureData: string,
  timestamp: Date
): string {
  const dataToHash = [
    consentContent,
    patientName,
    signatureData,
    timestamp.toISOString(),
  ].join("|");
  return hashValue(dataToHash);
}

// PHI field definitions for each model
export const PHI_FIELDS = {
  patient: [
    "firstName",
    "lastName",
    "email",
    "phone",
    "address",
    "ssn",
    "emergencyPhone",
  ] as const,
  clinicalHistory: [
    "familyHistory",
    "personalHistory",
    "currentIllness",
    "chiefComplaint",
    "physicalInspection",
  ] as const,
  progressNote: ["content"] as const,
};

// Helper to encrypt patient PHI
export function encryptPatientPHI(
  data: Record<string, unknown>
): Record<string, unknown> {
  return encryptPHIFields(data, PHI_FIELDS.patient as unknown as string[]);
}

// Helper to decrypt patient PHI
export function decryptPatientPHI(
  data: Record<string, unknown>
): Record<string, unknown> {
  return decryptPHIFields(data, PHI_FIELDS.patient as unknown as string[]);
}

// Generate a secure random token
export function generateSecureToken(length: number = 32): string {
  return crypto.randomBytes(length).toString("hex");
}

// Calculate file checksum
export function calculateChecksum(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
