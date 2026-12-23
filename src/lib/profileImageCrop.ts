export type CropCenter = { x: number; y: number };

// Coordinates are in source pixels, shared by the preview and the export.
export function profileCropRect(width: number, height: number, zoom: number, center: CropCenter) {
  const size = Math.min(width, height) / Math.max(1, zoom);
  const x = Math.min(width - size / 2, Math.max(size / 2, center.x * width));
  const y = Math.min(height - size / 2, Math.max(size / 2, center.y * height));
  return { x: x - size / 2, y: y - size / 2, size, center: { x: x / width, y: y / height } };
}
