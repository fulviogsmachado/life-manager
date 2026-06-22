/** Gera ID único sem depender de crypto global. */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}
