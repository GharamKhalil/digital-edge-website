/** يحد الجسم أثناء قراءته، حتى عند غياب Content-Length أو عدم صحته. */
export class BodyTooLargeError extends Error {}

export async function readLimitedRequest(request: Request, maxBytes: number): Promise<Request> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError();
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  if (reader) {
    try {
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          void reader.cancel().catch(()=>{});
          throw new BodyTooLargeError();
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  const headers = new Headers(request.headers);
  headers.delete('content-length');
  return new Request(request.url, {method: request.method, headers, body: bytes.buffer});
}
