const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_IMAGE_LENGTH = 3 * 1024 * 1024; // ~3MB base64 string per image
const MAX_TOTAL_DATA_IMAGE_LENGTH = 8 * 1024 * 1024; // keep document safely below MongoDB 16MB BSON limit

export function isValidObjectId(id: unknown): boolean {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id);
}

export function isSafeImageSource(src: unknown): src is string {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed.length <= MAX_DATA_IMAGE_LENGTH;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeImageList(images: unknown): string[] | null {
  if (!Array.isArray(images)) return null;
  if (images.length > 10) return null;

  const cleaned: string[] = [];
  let totalDataImageLength = 0;
  for (const item of images) {
    if (!isSafeImageSource(item)) return null;
    const trimmed = item.trim();
    if (trimmed.startsWith('data:image/')) {
      totalDataImageLength += trimmed.length;
      if (totalDataImageLength > MAX_TOTAL_DATA_IMAGE_LENGTH) return null;
    }
    cleaned.push(trimmed);
  }
  return cleaned;
}

export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .trim();
}
