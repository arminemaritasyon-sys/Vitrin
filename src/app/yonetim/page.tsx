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
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

function sendImage(file: File, onProgress: (value: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file);
    xhr.open("POST", "/api/admin/images");
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) onProgress(Math.round(event.loaded / event.total * 100)); };
    xhr.onload = () => {
      let data: { error?: string } = {};
      try { data = JSON.parse(xhr.responseText || "{}"); } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(data.error || "Yükleme başarısız."));
    };
    xhr.onerror = () => reject(new Error("Bağlantı hatası. Tekrar deneyin."));
    xhr.send(form);
  });
}

function formatSize(bytes: number) {
  if (!bytes) return "—";
  return bytes >= 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + " MB" : Math.round(bytes / 1024) + " KB";
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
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

  async function uploadFiles(files: FileList | File[]) {
    if (!files.length || busy) return;
    setBusy(true); setMessage("");
    try {
      for (const file of Array.from(files)) {
        if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) throw new Error("Yalnızca JPG, PNG, WEBP veya AVIF görseller yüklenebilir.");
        const uploadFile = file.size > 3.7 * 1024 * 1024 ? await compressImage(file) : file;
        if (uploadFile.size > 4 * 1024 * 1024) throw new Error("Görsel 4 MB sınırını aşıyor.");
        await sendImage(uploadFile, setProgress);
      }
      setMessage("Görseller başarıyla yüklendi.");
      await loadImages();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Yükleme sırasında hata oluştu."); }
    finally { setBusy(false); setProgress(0); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function remove(pathname: string) {
    if (!window.confirm("Bu görseli kaldırmak istiyor musunuz?")) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/images", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pathname }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Silinemedi.");
      await loadImages(); setMessage("Görsel kaldırıldı.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Silme sırasında hata oluştu."); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false); setImages([]);
  }

  if (!authenticated) return (
    <main className="admin-login-screen">
      <form className="admin-login-card" onSubmit={login}>
        <a href="/" className="admin-brand">vitrin<span>.</span></a>
        <div className="admin-login-kicker">YÖNETİM MERKEZİ</div>
        <h1>Tekrar hoş geldiniz</h1>
        <p>Devam etmek için yönetici parolanızı girin.</p>
        <label htmlFor="admin-password">Yönetici parolası</label>
        <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button disabled={busy}>{busy ? "Kontrol ediliyor…" : "Panele giriş yap"}</button>
        {message && <p className="admin-message">{message}</p>}
        <a className="admin-login-back" href="/">← Siteye dön</a>
      </form>
    </main>
  );

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <a href="/" className="admin-brand">vitrin<span>.</span></a>
        <div className="sidebar-caption">ÇALIŞMA ALANI</div>
        <a className="sidebar-link active" href="#overview"><span className="sidebar-symbol">▦</span> Genel bakış</a>
        <a className="sidebar-link" href="#gallery"><span className="sidebar-symbol">▧</span> İlan görselleri <span className="sidebar-badge">{images.length}</span></a>
        <div className="sidebar-bottom"><span className="admin-avatar">V</span><span><b>Yönetici</b><small>Vitrin hesabı</small></span><button onClick={logout} aria-label="Çıkış yap" title="Çıkış yap">↗</button></div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div><span className="topbar-muted">VİTRİN /</span> Yönetim</div>
          <div className="topbar-actions"><span className="admin-status-dot" /> Sistem aktif <a href="/" target="_blank" rel="noreferrer">Siteyi görüntüle ↗</a></div>
        </header>

        <div className="dashboard-content" id="overview">
          <div className="dashboard-heading">
            <div><div className="dashboard-eyebrow">GENEL BAKIŞ</div><h1>Yönetim paneli</h1><p>Vitrin içeriklerini buradan yönetin.</p></div>
            <button className="dashboard-primary" onClick={() => fileRef.current?.click()} disabled={busy}>＋ Görsel ekle</button>
          </div>

          <div className="dashboard-stats">
            <article className="dashboard-stat"><span>TOPLAM GÖRSEL</span><strong>{images.length}</strong><small>Yayındaki içerikler</small></article>
            <article className="dashboard-stat"><span>DEPOLAMA</span><strong>{formatSize(images.reduce((sum, item) => sum + (item.size || 0), 0))}</strong><small>Görsellerin toplam boyutu</small></article>
            <article className="dashboard-stat"><span>SON GÜNCELLEME</span><strong>{images[0]?.uploadedAt ? new Date(images[0].uploadedAt).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }) : "—"}</strong><small>Son yüklenen görsel</small></article>
          </div>

          <section className="dashboard-section" aria-labelledby="upload-title">
            <div className="section-heading"><div><h2 id="upload-title">Yeni görsel yükle</h2><p>Görseller ana sayfada otomatik yayınlanır.</p></div><span className="section-tag">İÇERİK YÖNETİMİ</span></div>
            <div className={`dashboard-dropzone ${dragging ? "is-dragging" : ""}`} onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); void uploadFiles(e.dataTransfer.files); }}>
              <div className="upload-icon">↑</div><strong>Görselleri buraya bırakın</strong><span>veya bilgisayarınızdan dosya seçin</span>
              <button type="button" onClick={() => fileRef.current?.click()} disabled={busy}>Dosya seç</button>
              <small>JPG, PNG, WEBP, AVIF · Otomatik optimizasyon · Maksimum 4 MB</small>
            </div>
            <input ref={fileRef} className="admin-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(e) => void uploadFiles(e.target.files || [])} disabled={busy} />
            {busy && <div className="dashboard-progress-wrap"><div className="dashboard-progress"><span style={{ width: progress + "%" }} /></div><small>Yükleniyor… {progress}%</small></div>}
            {message && <p className="dashboard-feedback" role="status">{message}</p>}
          </section>

          <section className="dashboard-section gallery-section" id="gallery">
            <div className="section-heading"><div><h2>Yayındaki görseller</h2><p>Yayındaki ilan görsellerini görüntüleyin ve yönetin.</p></div><span className="gallery-total">{images.length} kayıt</span></div>
            {images.length ? <div className="dashboard-gallery">{images.map((item, index) => <article className="dashboard-image-card" key={item.pathname}><div className="dashboard-image-preview"><img src={item.url} alt={`Yayındaki görsel ${index + 1}`} loading="lazy" /></div><div className="dashboard-image-meta"><div><b>Görsel {index + 1}</b><span>{new Date(item.uploadedAt).toLocaleDateString("tr-TR")} · {formatSize(item.size)}</span></div><button onClick={() => void remove(item.pathname)} disabled={busy}>Kaldır</button></div></article>)}</div> : <div className="dashboard-empty"><strong>Henüz görsel yok</strong><span>İlk görselinizi yükleyerek başlayın.</span></div>}
          </section>
          <footer className="dashboard-footer">Vitrin Yönetim Merkezi <span>Güvenli yönetim oturumu</span></footer>
        </div>
      </section>
    </main>
  );
}
