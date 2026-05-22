/** Shrink and normalize photos before upload (faster Groq analysis, less bandwidth). */
export async function compressImageForUpload(
  file: File,
  maxDim = 512,
  quality = 0.72,
): Promise<File> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
    resizeWidth: maxDim,
    resizeHeight: maxDim,
    resizeQuality: "high",
  });

  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Could not process image");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const encode = (mime: string, ext: string) =>
    new Promise<File>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (!b) {
            reject(new Error("Could not compress image"));
            return;
          }
          const base = file.name.replace(/\.[^.]+$/, "") || "meal";
          resolve(new File([b], `${base}.${ext}`, { type: mime }));
        },
        mime,
        quality,
      );
    });

  try {
    return await encode("image/webp", "webp");
  } catch {
    return encode("image/jpeg", "jpg");
  }
}
