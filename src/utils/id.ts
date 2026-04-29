/**
 * UUID generator wrapper using crypto.randomUUID()
 * Provides a consistent ID generation interface for todos
 */

/**
 * Generates a new UUID v4 string
 * @returns A unique identifier string
 */
export function generateId(): string {
  return crypto.randomUUID();
}
