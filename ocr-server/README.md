---
title: Scanota PaddleOCR
emoji: ⛽
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# Scanota PaddleOCR Server (Gratis untuk Vercel)

Server khusus untuk menjalankan **PaddleOCR (RapidOCR ONNX)** secara gratis agar dapat dipanggil oleh frontend **Vercel** (`https://scanota-six.vercel.app`).

## Cara Deploy Gratis (Hugging Face Spaces — Tanpa Kartu Kredit)

1. Buat akun gratis di [huggingface.co](https://huggingface.co).
2. Klik **New Space**:
   - **Space name**: `scanota-ocr`
   - **SDK**: pilih **Docker** → **Blank**
   - **Hardware**: **CPU basic (Free - 2 vCPU, 16 GB RAM)**
   - **Visibility**: **Public**
3. Upload ke-4 file di folder `ocr-server/` ini (`README.md`, `Dockerfile`, `requirements.txt`, `app.py`) ke Space tersebut.
4. Tunggu status Space menjadi **Running**, lalu salin URL langsung Space (formatnya: `https://<username>-scanota-ocr.hf.space`).
5. Buka dashboard **Vercel** project `scanota` → **Settings** → **Environment Variables**, lalu tambahkan:
   - **Name**: `VITE_OCR_API_URL`
   - **Value**: `https://<username>-scanota-ocr.hf.space`
6. Klik **Redeploy** di Vercel. Sekarang tombol scan PaddleOCR di Vercel akan langsung memanggil server gratis ini.

## Alternatif Gratis Lain: Render.com (Langsung dari Repo GitHub)

Jika di Hugging Face Spaces hanya muncul Static atau ingin langsung terhubung dengan GitHub:

1. Login gratis ke [render.com](https://render.com) menggunakan akun **GitHub**.
2. Klik **New +** → pilih **Web Service** (bukan *Static Site*).
3. Pilih repositori `scanota`.
4. Isi pengaturan berikut:
   - **Root Directory**: `ocr-server`
   - **Language / Environment**: **Docker**
   - **Instance Type**: **Free ($0 / month)**
5. Klik **Create Web Service** dan tunggu sampai status **Live**.
6. Salin URL yang diberikan (misal `https://scanota-ocr.onrender.com`), lalu masukkan ke **Vercel Environment Variables** dengan nama `VITE_OCR_API_URL`, kemudian **Redeploy** Vercel.


