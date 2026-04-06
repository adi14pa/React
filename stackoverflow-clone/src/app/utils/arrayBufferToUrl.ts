export function arrayBufferToUrl(buffer: ArrayBuffer) {
  const blob = new Blob([buffer], { type: "image/png" });
  return URL.createObjectURL(blob);
}
