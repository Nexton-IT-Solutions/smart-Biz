export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 1024 * 1024;
const MAX_DIMENSION = 1280;

// returns what is wrong with the file's type, or nothing
export function checkImage(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP picture.';
}

interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

async function loadImage(file: File): Promise<LoadedImage> {
  if ('createImageBitmap' in window) {
    const bitmap = await createImageBitmap(file);

    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not read the picture.'));
      element.src = url;
    });

    return { source: image, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

// resize and compress a picked picture until it fits the 1 MB upload limit
export async function compressImage(file: File): Promise<File> {
  const loaded = await loadImage(file).catch(() => null);
  if (!loaded) {
    if (file.size > MAX_IMAGE_BYTES) throw new Error('That picture is too large. Choose a smaller one.');
    return file;
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(loaded.width, loaded.height));
  if (file.size <= MAX_IMAGE_BYTES && scale === 1) {
    loaded.close();
    return file;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(loaded.width * scale));
  canvas.height = Math.max(1, Math.round(loaded.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    loaded.close();
    return file;
  }
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(loaded.source, 0, 0, canvas.width, canvas.height);
  loaded.close();

  for (const quality of [0.85, 0.72, 0.6, 0.48]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob && blob.size <= MAX_IMAGE_BYTES) return new File([blob], 'product.jpg', { type: 'image/jpeg' });
  }

  throw new Error('That picture is too large, even compressed. Choose a smaller one.');
}
