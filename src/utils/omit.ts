/**
 * Omit fields from passed object
 *
 * @param o - object to omit fields
 * @param k - keys to omit from object
 * @returns a new object with "k" properties omitted
 */
export function omit<T extends { [k: PropertyKey]: any }, K extends keyof T>(
  o: T,
  k: K[],
): Omit<T, K> {
  const keys = new Set(k);
  const result = {};

  for (const [key, value] of Object.entries(o)) {
    if (!keys.has(key as K)) {
      result[key] = value as T[K];
    }
  }

  return result as Omit<T, K>;
}
