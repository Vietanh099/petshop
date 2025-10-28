/**
 * Password Hashing Utility Functions
 *
 * Provides secure password hashing and comparison using bcrypt.
 */

import bcrypt from 'bcryptjs';

/**
 * Number of salt rounds for bcrypt hashing
 * Higher = more secure but slower
 * 12 is recommended for production use
 */
const SALT_ROUNDS = 12;

/**
 * Hash a plain text password using bcrypt
 *
 * @param password - Plain text password to hash
 * @returns Promise<string> - Hashed password
 *
 * @example
 * ```typescript
 * const hashedPassword = await hashPassword('mySecretPassword123');
 * // Store hashedPassword in database
 * ```
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }

  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
}

/**
 * Compare a plain text password with a hashed password
 *
 * @param password - Plain text password to check
 * @param hashedPassword - Hashed password from database
 * @returns Promise<boolean> - true if passwords match, false otherwise
 *
 * @example
 * ```typescript
 * const isValid = await comparePassword('userInput123', storedHashedPassword);
 * if (isValid) {
 *   console.log('Password correct!');
 * } else {
 *   console.log('Invalid password');
 * }
 * ```
 */
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  if (!password || !hashedPassword) {
    return false;
  }

  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    console.error('Error comparing password:', error);
    return false;
  }
}

/**
 * Validate password strength
 *
 * Requirements:
 * - At least 8 characters
 * - Contains at least one uppercase letter
 * - Contains at least one lowercase letter
 * - Contains at least one number
 * - Contains at least one special character (optional)
 *
 * @param password - Password to validate
 * @returns Object with validation result and error message
 *
 * @example
 * ```typescript
 * const validation = validatePasswordStrength('WeakPass');
 * if (!validation.isValid) {
 *   console.log(validation.message);
 * }
 * ```
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  message: string;
} {
  if (!password) {
    return {
      isValid: false,
      message: 'Password is required',
    };
  }

  if (password.length < 8) {
    return {
      isValid: false,
      message: 'Password must be at least 8 characters long',
    };
  }

  if (password.length > 128) {
    return {
      isValid: false,
      message: 'Password must not exceed 128 characters',
    };
  }

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  if (!hasUpperCase) {
    return {
      isValid: false,
      message: 'Password must contain at least one uppercase letter',
    };
  }

  if (!hasLowerCase) {
    return {
      isValid: false,
      message: 'Password must contain at least one lowercase letter',
    };
  }

  if (!hasNumber) {
    return {
      isValid: false,
      message: 'Password must contain at least one number',
    };
  }

  // Optional: Check for special characters
  // const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  // if (!hasSpecialChar) {
  //   return {
  //     isValid: false,
  //     message: 'Password must contain at least one special character',
  //   };
  // }

  return {
    isValid: true,
    message: 'Password is strong',
  };
}

/**
 * Generate a random password
 *
 * @param length - Length of password (default: 12)
 * @param includeSpecialChars - Include special characters (default: true)
 * @returns Generated random password
 *
 * @example
 * ```typescript
 * const randomPassword = generateRandomPassword(16, true);
 * console.log('Generated password:', randomPassword);
 * ```
 */
export function generateRandomPassword(
  length: number = 12,
  includeSpecialChars: boolean = true
): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let charset = uppercase + lowercase + numbers;
  if (includeSpecialChars) {
    charset += specialChars;
  }

  let password = '';

  // Ensure at least one character from each required set
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];

  if (includeSpecialChars) {
    password += specialChars[Math.floor(Math.random() * specialChars.length)];
  }

  // Fill the rest with random characters
  const remainingLength = length - password.length;
  for (let i = 0; i < remainingLength; i++) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }

  // Shuffle the password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}
