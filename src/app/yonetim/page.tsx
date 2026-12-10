"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

type ImageItem = { url: string; pathname: string; size: number; uploadedAt: string };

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
        if (file.size > 25 * 1024 * 1024) throw new Error("Her görsel en fazla 25 MB olabilir.");
        await upload(`vitrin/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`, file, {
          access: "public",
          handleUploadUrl: "/api/admin/images",
          onUploadProgress: (event) => setProgress(Math.round(event.percentage)),
        });
        setProgress(0);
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
          <div className="upload-panel"><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={upload} disabled={busy} /><small>JPG, PNG, WEBP veya AVIF · En fazla 25 MB / görsel</small>{busy && <div className="upload-progress"><span style={{ width: `${progress}%` }} /></div>}{busy && <small>{progress}%</small>}</div>
          {message && <p className="admin-message">{message}</p>}
          <div className="admin-count">{images.length} GÖRSEL</div>
          <div className="admin-image-list">{images.map((item) => <article className="admin-image" key={item.pathname}><img src={item.url} alt="" /><div><span>{new Date(item.uploadedAt).toLocaleDateString("tr-TR")}</span><button onClick={() => remove(item.pathname)} disabled={busy}>Kaldır</button></div></article>)}</div>
        </section>
      )}
    </main>
  );
}
