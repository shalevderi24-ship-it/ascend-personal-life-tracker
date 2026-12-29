// Photos are shrunk to a sensible size before storing.
import { status } from './store.js';
export async function shrink(file, max = 1600) {
  if (!file.type.startsWith('image/') && file.type) throw new Error('Choose an image file.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    await img.decode().catch(() => { throw new Error('This image format cannot be read. Try a JPEG or PNG.'); });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('The image could not be processed.')), 'image/jpeg', .85));
  } finally { URL.revokeObjectURL(url); }
}
export const storePhoto = async file => status.backend.putPhoto(await shrink(file));
export const toDataUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
export const fromDataUrl = u => { const [h, b] = u.split(','); return new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: h.match(/data:([^;]+)/)[1] }); };
