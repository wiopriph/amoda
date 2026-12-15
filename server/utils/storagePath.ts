// Путь файла внутри бакета по его публичному адресу
export function getStoragePath(imageUrl: string | null | undefined, bucket: string): string | null {
  if (!imageUrl) {
    return null;
  }

  const marker = `/storage/v1/object/public/${bucket}/`;

  try {
    const pathName = new URL(imageUrl).pathname;
    const markerIndex = pathName.indexOf(marker);

    if (markerIndex === -1) {
      return null;
    }

    return decodeURIComponent(pathName.slice(markerIndex + marker.length));
  } catch {
    return null;
  }
}
