/**
 * Compresses an image File client-side (max 1280px wide, JPEG 0.82)
 * and uploads it via POST /api/upload so the server saves a crisp WebP
 * file to disk and returns a tiny URL string (prevents MySQL max_allowed_packet errors).
 */
export async function uploadCompressedImage(
  file: File,
  type: "articles" | "team" | "profiles" | "ads" = "articles"
): Promise<{ url: string; filename: string }> {
  const compressedDataUrl = await compressFileToDataUrl(file, 1280, 0.82);

  try {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataUrl: compressedDataUrl,
        filename: file.name.replace(/\.[^.]+$/, ""),
        type,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.url) {
        return {
          url: String(data.url),
          filename: String(data.filename || file.name),
        };
      }
    }
  } catch (err) {
    console.warn("Server upload fallback to compressed DataURL:", err);
  }

  // Fallback: smaller compressed JPEG DataURL (typically 60–150 KB, safe for MySQL)
  return { url: compressedDataUrl, filename: file.name };
}

function compressFileToDataUrl(
  file: File,
  maxWidth: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const rawUrl = String(reader.result || "");
      const img = new window.Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
