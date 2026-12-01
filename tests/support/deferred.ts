/** Promessas que o teste resolve na ordem que quiser. */
export function deferred<T>() {
  const pending: { resolve: (value: T) => void; reject: (error: Error) => void }[] = [];
  const next = () => new Promise<T>((resolve, reject) => pending.push({ resolve, reject }));
  return { pending, next };
}
