"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { FaCopy, FaDownload } from "react-icons/fa6";

export default function SharePanel() {
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const u = location.origin;
    setUrl(u);
    QRCode.toDataURL(u, { width: 640, margin: 2, color: { dark: "#2C1842", light: "#FFFFFF" } }).then(setQr);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* เบราว์เซอร์ไม่อนุญาต */
    }
  };

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {qr ? <img src={qr} alt="QR code ของหน้า Link Bio" className="h-24 w-24 rounded-lg" /> : <div className="h-24 w-24 rounded-lg bg-canvas" />}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">ลิงก์หน้าเว็บ</p>
        <p className="truncate text-sm font-medium">{url}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={copy} className="flex h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm active:scale-95">
            <FaCopy /> {copied ? "คัดลอกแล้ว" : "คัดลอก"}
          </button>
          {qr && (
            <a href={qr} download="camt-link-bio-qr.png" className="flex h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm active:scale-95">
              <FaDownload /> QR
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
