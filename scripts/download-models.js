/**
 * Download PaddleOCR ONNX models for browser-based OCR
 * Run with: node scripts/download-models.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODELS_DIR = path.resolve(__dirname, '../public/models');

// Use SWHL/RapidOCR models from HuggingFace (PP-OCRv4 ONNX for browser)
const MODELS = [
  { 
    name: 'det.onnx', 
    url: 'https://huggingface.co/SWHL/RapidOCR/resolve/main/PP-OCRv4/ch_PP-OCRv4_det_infer.onnx',
    desc: 'Detection model (4.5MB)'
  },
  { 
    name: 'rec.onnx', 
    url: 'https://huggingface.co/SWHL/RapidOCR/resolve/main/PP-OCRv4/ch_PP-OCRv4_rec_infer.onnx',
    desc: 'Recognition model - Chinese+English (10.9MB)'
  },
  { 
    name: 'cls.onnx', 
    url: 'https://huggingface.co/SWHL/RapidOCR/resolve/main/PP-OCRv1/ch_ppocr_mobile_v2.0_cls_infer.onnx',
    desc: 'Classification model (572KB)'
  },
  { 
    name: 'ppocr_keys_v1.txt', 
    url: 'https://raw.githubusercontent.com/PaddlePaddle/PaddleOCR/release/2.6/ppocr/utils/ppocr_keys_v1.txt',
    desc: 'Character dictionary (6KB)'
  }
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    
    console.log(`⬇️  Downloading ${path.basename(dest)}...`);
    
    const makeRequest = (requestUrl) => {
      const urlObj = new URL(requestUrl);
      
      https.get(requestUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }, (response) => {
        // Handle redirects (301, 302, 303, 307, 308)
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          // Resolve relative redirect URLs
          const redirectUrl = new URL(response.headers.location, requestUrl).href;
          console.log(`   Following redirect...`);
          return makeRequest(redirectUrl);
        }
        
        if (response.statusCode !== 200) {
          file.close();
          fs.unlinkSync(dest);
          reject(new Error(`Failed to download: ${response.statusCode}`));
          return;
        }
        
        const totalSize = parseInt(response.headers['content-length'], 10) || 0;
        let downloadedSize = 0;
        
        response.on('data', (chunk) => {
          downloadedSize += chunk.length;
          if (totalSize > 0) {
            const percent = ((downloadedSize / totalSize) * 100).toFixed(1);
            const mb = (downloadedSize / 1024 / 1024).toFixed(1);
            const totalMb = (totalSize / 1024 / 1024).toFixed(1);
            process.stdout.write(`\r   Progress: ${percent}% (${mb}MB / ${totalMb}MB)`);
          } else {
            const mb = (downloadedSize / 1024 / 1024).toFixed(1);
            process.stdout.write(`\r   Downloaded: ${mb}MB`);
          }
        });
        
        response.pipe(file);
        
        file.on('finish', () => {
          file.close();
          console.log(`\n✅ Downloaded ${path.basename(dest)}`);
          resolve();
        });
        
        file.on('error', (err) => {
          file.close();
          fs.unlink(dest, () => {});
          reject(err);
        });
      }).on('error', (err) => {
        file.close();
        fs.unlink(dest, () => {});
        reject(err);
      });
    };
    
    makeRequest(url);
  });
}

async function main() {
  console.log('🚀 Downloading PaddleOCR ONNX models...\n');
  
  // Create models directory if not exists
  if (!fs.existsSync(MODELS_DIR)) {
    fs.mkdirSync(MODELS_DIR, { recursive: true });
  }
  
  // Download each model
  for (const model of MODELS) {
    const dest = path.join(MODELS_DIR, model.name);
    
    // Skip if already exists and has correct size
    if (fs.existsSync(dest)) {
      const stats = fs.statSync(dest);
      if (stats.size > 0 && (!model.size || Math.abs(stats.size - model.size) < 100000)) {
        console.log(`⏭️  ${model.name} already exists (${(stats.size / 1024 / 1024).toFixed(1)}MB), skipping...`);
        continue;
      } else {
        console.log(`🔄 ${model.name} exists but incomplete, re-downloading...`);
        fs.unlinkSync(dest);
      }
    }
    
    try {
      await downloadFile(model.url, dest);
    } catch (error) {
      console.error(`❌ Failed to download ${model.name}:`, error.message);
      process.exit(1);
    }
  }
  
  console.log('\n✅ All models downloaded successfully!');
  console.log(`📂 Location: ${MODELS_DIR}`);
}

main().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});
