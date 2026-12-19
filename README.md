# ⛽ FuelScan - Pemindai Nota Bensin SPBU (OCR & AI Vision)

Aplikasi web modern berbasis **Vue 3 + Vite** untuk memindai, membaca teks (OCR), dan mengekstrak rincian **Nota / Struk Bensin SPBU** (Pertamina, Shell, BP-AKR, Vivo) secara otomatis dan terstruktur.

![Vue 3](https://img.shields.io/badge/Vue-3.5-emerald?logo=vue.js)
![Vite](https://img.shields.io/badge/Vite-6.0-purple?logo=vite)
![PaddleOCR](https://img.shields.io/badge/OCR-PaddleOCR_ONNX-orange)
![Tesseract.js](https://img.shields.io/badge/OCR-Tesseract.js-blue)
![Qwen 2.5 VL](https://img.shields.io/badge/AI-Qwen_2.5_VL-cyan)

---

## 🌟 Fitur Utama

- 🔍 **Triple Engine OCR & Vision AI**:
  - **PaddleOCR (Deep Learning, Browser-Based)**: OCR modern dengan akurasi tinggi untuk struk thermal, berjalan 100% di browser menggunakan ONNX Runtime tanpa server backend!
  - **Tesseract.js (Offline)**: Berjalan 100% di browser tanpa perlu server atau API key.
  - **Qwen 2.5 VL AI Vision**: Ekstraksi AI tingkat lanjut via OpenRouter / Alibaba DashScope untuk struk yang buram, miring, atau tulisan pudar.
  - **Google Gemini AI Vision**: Opsi alternatif ekstraksi cerdas.
- 📸 **Optimasi Kamera 720p & Kamera HP**:
  - Dukungan akses kamera native resolusi tinggi (12 MP – 48 MP).
  - Digital Zoom (1.5x, 2x, 2.5x) dengan kotak panduan (*framing box*).
  - **Super-Resolution 2x Upscaling** dan **Convolution Edge Sharpening** untuk memperjelas teks kertas thermal struk pudar.
- 👥 **Multi-Pengguna / Driver Profile Management**:
  - Ganti profil pengguna aktif dalam 1 klik di Navbar.
  - Tambah, edit, dan kelola nama karyawan / pengemudi.
- 📊 **Statistik & Analisis Pengeluaran**:
  - Total rupiah pengeluaran BBM, total volume liter, dan rata-rata harga/liter.
  - Grafik pengeluaran per nama pengemudi dan distribusi jenis BBM.
- 📥 **Riwayat & Ekspor Excel (CSV)**:
  - Pencarian dan filter nama pengguna / jenis BBM.
  - Ekspor data transaksi ke file Excel (CSV).
- 🧾 **Contoh Struk Bawaan (1-Click Demo)**:
  - Tersedia contoh struk Pertamina Pertamax, Pertalite, Shell V-Power, dan BP 92 siap uji tanpa perlu foto struk sendiri.

---

## 🚀 Panduan Instalasi & Menjalankan

1. **Clone Repository**:
   ```bash
   git clone https://github.com/satriaramadhan28/scan.git
   cd scan
   ```

2. **Install Dependensi**:
   ```bash
   npm install
   ```

3. **Download PaddleOCR Models** (untuk OCR Deep Learning):
   ```bash
   npm run download-models
   ```
   
   Ini akan mendownload model ONNX (~15MB) dari HuggingFace:
   - `det.onnx` - Text detection (4.5MB)
   - `rec.onnx` - Text recognition (10.4MB)
   - `cls.onnx` - Text orientation (0.6MB)

4. **Jalankan Backend dan Development Server** di dua terminal:
   ```bash
   npm run dev:backend
   ```
   ```bash
   npm run dev
   ```
   Buka browser di `http://localhost:5173/`.

   Untuk membuka aplikasi dari HP, sambungkan HP dan laptop ke Wi-Fi yang sama, lalu buka `http://IP-LAPTOP:5173/` di HP. Permintaan API akan diteruskan melalui server Vite ke backend di laptop pada port `3000`.

5. **Build untuk Produksi**:
   ```bash
   npm run build
   ```

---

## ☁️ Deploy ke Vercel (Gratis & Mudah)

Aplikasi ini bisa dideploy **100% gratis** ke Vercel tanpa perlu server backend Python atau kartu debit!

### Langkah Deploy:

1. **Push ke GitHub** (jika belum):
   ```bash
   git add .
   git commit -m "Add PaddleOCR browser-based OCR"
   git push origin main
   ```

2. **Import ke Vercel**:
   - Buka [vercel.com](https://vercel.com) dan login dengan GitHub
   - Klik **"Add New Project"** → Pilih repository `scan`
   - Vercel otomatis detect Vite dan siap deploy

3. **Build & Deploy**:
   - Vercel akan otomatis:
     - Run `npm install`
     - Run `npm run download-models` (download ONNX models)
     - Run `npm run build`
   - Setelah selesai, aplikasi langsung live di `https://<project-name>.vercel.app`

4. **Konfigurasi Build** (opsional):
   
   Tambahkan command untuk download models di Vercel:
   
   - **Build Command**: `npm run download-models && npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### Catatan Penting:
- ✅ **Tidak perlu backend Python** - PaddleOCR berjalan langsung di browser
- ✅ **Tidak perlu kartu debit** - Deploy sepenuhnya gratis di Vercel
- ✅ **Models auto-download** - Script otomatis download models saat build
- ⚠️ **Models di .gitignore** - File ONNX (~15MB) tidak di-commit ke git, didownload saat build
- 💡 **Alternatif**: Jika build timeout, upload models manual ke `public/models/` dan commit

---

## 🛠️ Teknologi yang Digunakan

- **Frontend**: Vue 3 (Composition API `<script setup>`), Vite
- **Styling**: Vanilla CSS Modern (Glassmorphism, Automotive Dark Theme)
- **Icons**: Lucide Vue (`lucide-vue-next`)
- **OCR Engines**: 
  - **PaddleOCR** (PP-OCRv4 ONNX via @gutenye/ocr-browser + onnxruntime-web)
  - **Tesseract.js** (Bahasa Indonesia & Inggris)
- **AI Models**: Qwen 2.5 VL (OpenRouter / DashScope), Google Gemini 1.5 Flash
- **Utility**: Canvas Confetti, jsPDF

---

## 📦 Database Configuration

Aplikasi ini menggunakan MySQL untuk menyimpan data transaksi. Anda memiliki dua pilihan:

### Option 1: Local Database (Development)
Gunakan MySQL lokal dengan konfigurasi default di `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_DATABASE=scanota
```

### Option 2: TiDB Cloud (shared across devices)
Di TiDB Cloud, buka instance lalu pilih **Connect** untuk melihat host, username, dan kredensial koneksi MySQL. TiDB Cloud Starter memakai TLS dan port `4000`.

Untuk backend lokal, tambahkan variabel opsional berikut ke `.env`. Biarkan `DB_*` yang sudah ada tetap seperti semula; jika `TIDB_HOST` diisi, backend memakai `TIDB_*` untuk koneksi cloud:
```env
TIDB_HOST=<host dari TiDB Connect>
TIDB_PORT=4000
TIDB_USER=<username TiDB>
TIDB_PASSWORD=<password TiDB>
TIDB_DATABASE=<nama database>
```

TLS aktif otomatis untuk koneksi TiDB. Jika alur koneksi TiDB meminta sertifikat CA, simpan sebagai `certs/tidb-ca.pem` lalu tambahkan `TIDB_CA_PATH=certs/tidb-ca.pem`. Untuk Vercel, masukkan isi sertifikat PEM sebagai `TIDB_SSL_CA` di Environment Variables.

Jalankan backend dengan `npm run dev:backend`, lalu frontend dengan `npm run dev` di terminal terpisah.

Sebelum beralih ke database cloud, salin data lokal secara aman dengan `npm run db:migrate:tidb -- --confirm`. Perintah ini hanya berjalan jika tabel `users` dan `fuel_receipts` di TiDB kosong; jika sudah ada isinya, migrasi berhenti tanpa menimpa data.

Untuk aplikasi yang di-deploy ke Vercel, tambahkan variabel `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, dan `TIDB_DATABASE` di **Project Settings → Environment Variables**. Tambahkan `TIDB_SSL_CA` bila sertifikat CA diperlukan, lalu deploy ulang. `.env` lokal tidak otomatis digunakan oleh Vercel.

Menghubungkan ke TiDB tidak menyalin data dari MySQL lokal. Tabel `users` dan `fuel_receipts` serta data yang ingin dipakai bersama perlu tersedia di database TiDB yang dipilih.

---

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.
