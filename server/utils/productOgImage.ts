const STORAGE_MARKER = '/storage/v1/object/public/products/';

// Путь файла внутри бакета products по его публичному адресу
export function getProductStoragePath(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) {
    return null;
  }

  if (imageUrl.startsWith('products/')) {
    return imageUrl;
  }

  try {
    const pathName = new URL(imageUrl).pathname;
    const markerIndex = pathName.indexOf(STORAGE_MARKER);

    if (markerIndex === -1) {
      return null;
    }

    return decodeURIComponent(pathName.slice(markerIndex + STORAGE_MARKER.length));
  } catch {
    return null;
  }
}
