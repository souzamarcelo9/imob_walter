import { app, IMOB_ID, isDemo } from '../config/firebase';

// Reduz a foto no navegador antes de enviar: economiza Storage e deixa o site leve.
async function shrink(file, max = 1920) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, fail) => { canvas.toBlob((b) => (b ? ok(b) : fail(new Error('Imagem inválida'))), 'image/webp', 0.82); });
}

export async function uploadPhoto(propertyId, file) {
  const blob = await shrink(file, isDemo ? 900 : 1920);
  if (isDemo) return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
  const { getDownloadURL, getStorage, ref, uploadBytes } = await import('firebase/storage');
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const target = ref(getStorage(app), `imobiliaria/${IMOB_ID}/properties/${propertyId}/${name}`);
  await uploadBytes(target, blob, { contentType: 'image/webp', cacheControl: 'public,max-age=31536000' });
  return getDownloadURL(target);
}
