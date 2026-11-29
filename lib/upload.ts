// التعرف على نوع الملف من محتواه (لا من اسمه ولا من ترويسة العميل)، ومفتاح تخزين من بصمة المحتوى:
// الملف نفسه يأخذ المفتاح نفسه فلا يتكرر، والاسم لا يأتي من المستخدم.
export type ImageMime = 'image/png' | 'image/jpeg' | 'image/webp';

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function sniffImage(bytes: Uint8Array): ImageMime | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes.length >= 24 && PNG.every((value, index) => bytes[index] === value) && ascii(12, 16) === 'IHDR') return 'image/png';
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 16 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP' && ascii(12, 15) === 'VP8') return 'image/webp';
  return null;
}

export async function mediaKey(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return 'projects/' + Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
}
