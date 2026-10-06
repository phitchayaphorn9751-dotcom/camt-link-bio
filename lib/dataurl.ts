/** แปลง data URL ของรูปเป็นไฟล์รูปจริง พร้อมแคชยาว (URL เปลี่ยนตาม ?v= เมื่อเปลี่ยนรูป) */
export function imageResponse(dataUrl: string | undefined): Response {
  const m = dataUrl?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) return new Response(null, { status: 404 });
  return new Response(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
