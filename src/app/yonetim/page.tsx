"use client";

import { useEffect, useRef, useState } from "react";

type ImageItem = { url: string; pathname: string; size: number; uploadedAt: string };

async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Görsel optimize edilemedi.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Görsel dönüştürülemedi.")), "image/webp", 0.84));
  return new File([blob], file.name.replace(/\\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

function sendImage(file: File, onProgress: (value: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file);
    xhr.open("POST", "/api/admin/images");
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    xhr.onload = () => {
      const data = JSON.parse(xhr.responseText || "{}");
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(data.error || "Yükleme başarısız."));
    };
    xhr.onerror = () => reject(new Error("Bağlantı hatası. Tekrar deneyin."));
    xhr.send(form);
  });
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  async function loadImages() {
    const response = await fetch("/api/admin/images", { cache: "no-store" });
    if (response.status === 401) { setAuthenticated(false); return; }
    const data = await response.json();
    setImages(data.images || []);
    setAuthenticated(true);
  }

  useEffect(() => { void loadImages(); }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Giriş başarısız.");
      setPassword(""); await loadImages();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Bir hata oluştu."); }
    finally { setBusy(false); }
  }

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setBusy(true); setMessage("");
    try {
      for (const file of files) {
        if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
          throw new Error("Yalnızca JPG, PNG, WEBP veya AVIF görseller yüklenebilir.");
        }
        const uploadFile = file.size > 3.7 * 1024 * 1024 ? await compressImage(file) : file;
        if (uploadFile.size > 4 * 1024 * 1024) throw new Error("Görsel 4 MB sınırını aşıyor.");
        await sendImage(uploadFile, setProgress);
      }
      setMessage("Görseller yüklendi."); await loadImages();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Yükleme sırasında hata oluştu."); }
    finally { setBusy(false); setProgress(0); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function remove(pathname: string) {
    if (!window.confirm("Bu görseli kaldırmak istiyor musunuz?")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/images", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pathname }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Silinemedi.");
      await loadImages();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Silme sırasında hata oluştu."); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false); setImages([]);
  }

  return (
    <main className="admin-shell">
      <header className="admin-header"><a href="/" className="admin-brand">vitrin<span>.</span></a><span>YÖNETİM</span></header>
      {!authenticated ? (
        <form className="login-panel" onSubmit={login}>
          <h1>Yönetici girişi</h1>
          <label htmlFor="admin-password">Parola</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button disabled={busy}>{busy ? "Kontrol ediliyor…" : "Giriş yap"}</button>
          {message && <p className="admin-message">{message}</p>}
        </form>
      ) : (
        <section className="admin-content">
          <div className="admin-title-row"><div><h1>Vitrin görselleri</h1><p>Yüklediğiniz görseller ana sayfada tam genişlikte yayınlanır.</p></div><button className="logout-button" onClick={logout}>Çıkış</button></div>
          <div className="upload-panel"><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={upload} disabled={busy} /><small>JPG, PNG, WEBP veya AVIF · Görsel otomatik optimize edilir · En fazla 4 MB</small>{busy && <div className="upload-progress"><span style={{ width: `${progress}%` }} /></div>}{busy && <small>{progress}%</small>}</div>
          {message && <p className="admin-message">{message}</p>}
          <div className="admin-count">{images.length} GÖRSEL</div>
          <div className="admin-image-list">{images.map((item) => <article className="admin-image" key={item.pathname}><img src={item.url} alt="" /><div><span>{new Date(item.uploadedAt).toLocaleDateString("tr-TR")}</span><button onClick={() => remove(item.pathname)} disabled={busy}>Kaldır</button></div></article>)}</div>
        </section>
      )}
    </main>
  );
}
