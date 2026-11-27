/** عنوان معلن صراحة للإنتاج؛ لا يُشتق من ترويسة Host القابلة للتزوير. */
export function resolveSiteUrl(value: string | undefined, development: boolean): string | null {
  if (!value) return development ? 'http://localhost:5173' : null;
  try {
    const url = new URL(value);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
    if (url.protocol !== 'https:' && !(development && local && url.protocol === 'http:')) return null;
    return url.origin;
  } catch { return null; }
}
