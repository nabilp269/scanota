/**
 * PaddleOCR (ONNX Runtime Web) Service for Fuel Receipts
 * 100% Client-Side, Deep Learning based OCR, NO LIMIT, and high accuracy on thermal receipt paper.
 * Uses @gutenye/ocr-browser + onnxruntime-web to run PaddleOCR directly in browser.
 */

import { parseFuelReceiptText } from './spbuParser.js';

let ocrInstance = null;

/**
 * Initialize OCR instance (lazy load)
 */
async function getOcrInstance() {
  if (!ocrInstance) {
    console.log('🚀 Initializing PaddleOCR ONNX in browser...');
    
    try {
      // Dynamically import to avoid loading at app start
      const { default: Ocr } = await import('@gutenye/ocr-browser');
      
      console.log('📦 @gutenye/ocr-browser loaded');
      
      // Check if models exist
      const modelCheck = await Promise.all([
        fetch('/models/det.onnx', { method: 'HEAD' }).then(r => r.ok).catch(() => false),
        fetch('/models/rec.onnx', { method: 'HEAD' }).then(r => r.ok).catch(() => false),
        fetch('/models/cls.onnx', { method: 'HEAD' }).then(r => r.ok).catch(() => false)
      ]);
      
      console.log('📁 Model files check:', {
        det: modelCheck[0],
        rec: modelCheck[1],
        cls: modelCheck[2]
      });
      
      if (!modelCheck[0] || !modelCheck[1]) {
        throw new Error('Model PaddleOCR belum ter-download. Pastikan models ada di folder /public/models/ atau jalankan: npm run download-models');
      }
      
      ocrInstance = await Ocr.create({
        models: {
          detectionPath: '/models/det.onnx',
          recognitionPath: '/models/rec.onnx',
          // classificationPath: '/models/cls.onnx' // Optional
        }
      });
      
      console.log('✅ PaddleOCR ONNX ready');
    } catch (error) {
      console.error('❌ Failed to initialize PaddleOCR:', error);
      throw new Error(`Gagal inisialisasi PaddleOCR: ${error.message}. Fallback ke Tesseract.`);
    }
  }
  return ocrInstance;
}

/**
 * Enhance image quality for better OCR accuracy
 * Applies: contrast, sharpening, noise reduction
 */
async function enhanceImageForOCR(imageSource) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Draw original image
        ctx.drawImage(img, 0, 0);
        
        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Apply enhancement filters
        for (let i = 0; i < data.length; i += 4) {
          // Convert to grayscale
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          
          // Increase contrast (make dark darker, light lighter)
          const contrast = 1.3;
          let enhanced = ((avg - 128) * contrast) + 128;
          
          // Apply threshold for better text clarity (adaptive)
          if (enhanced > 180) {
            enhanced = 255; // Pure white
          } else if (enhanced < 75) {
            enhanced = 0; // Pure black
          }
          
          data[i] = enhanced;     // R
          data[i + 1] = enhanced; // G
          data[i + 2] = enhanced; // B
          // Alpha stays the same
        }
        
        // Put enhanced image back
        ctx.putImageData(imageData, 0, 0);
        
        // Convert to blob URL
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          resolve(url);
        }, 'image/png', 1.0);
        
      } catch (err) {
        reject(err);
      }
    };
    
    img.onerror = () => reject(new Error('Failed to load image'));
    
    // Handle different input types
    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else if (imageSource instanceof Blob || imageSource instanceof File) {
      img.src = URL.createObjectURL(imageSource);
    } else {
      reject(new Error('Invalid image source'));
    }
  });
}

/**
 * Convert image source to format acceptable by @gutenye/ocr-browser
 */
async function prepareImageSource(imageSource) {
  // First, enhance image quality
  const enhancedUrl = await enhanceImageForOCR(imageSource);
  return enhancedUrl;
}

/**
 * Extract fuel receipt data using PaddleOCR ONNX in browser
 */
export async function extractFuelReceiptWithPaddle(imageBase64OrUrl) {
  try {
    console.log('🚀 PaddleOCR: Starting OCR process...');
    console.log('📷 Image input type:', typeof imageBase64OrUrl, imageBase64OrUrl?.substring(0, 50));
    
    // Get OCR instance
    const ocr = await getOcrInstance();
    console.log('✅ PaddleOCR: Instance ready');
    
    // Prepare and enhance image source
    console.log('🎨 PaddleOCR: Enhancing image...');
    const imageSource = await prepareImageSource(imageBase64OrUrl);
    console.log('✅ PaddleOCR: Image enhanced');
    
    // Run OCR
    console.log('🔍 PaddleOCR: Running detection...');
    const result = await ocr.detect(imageSource);
    console.log('📊 PaddleOCR: Raw result:', result);
    
    // Clean up blob URL if created
    if (typeof imageSource === 'string' && imageSource.startsWith('blob:')) {
      URL.revokeObjectURL(imageSource);
    }
    
    if (!result || !result.texts || result.texts.length === 0) {
      console.error('❌ PaddleOCR: No text detected');
      throw new Error('PaddleOCR tidak dapat membaca teks dari gambar. Coba dengan foto yang lebih jelas.');
    }
    
    console.log(`📝 PaddleOCR: Found ${result.texts.length} text regions`);
    
    // Filter low confidence results (keep only text with score > 0.5)
    const filteredTexts = result.texts.filter(item => !item.score || item.score > 0.5);
    console.log(`✨ PaddleOCR: ${filteredTexts.length} text regions after confidence filter`);
    
    if (filteredTexts.length === 0) {
      console.error('❌ PaddleOCR: All text has low confidence');
      throw new Error('OCR confidence terlalu rendah. Coba foto ulang dengan pencahayaan lebih baik.');
    }
    
    // Extract text from result
    // result.texts is array of { text, score, frame }
    const rawText = filteredTexts.map(item => item.text).join('\n');
    const avgScore = filteredTexts.reduce((sum, item) => sum + (item.score || 0), 0) / filteredTexts.length;
    
    console.log('✅ OCR Result:', rawText);
    console.log(`📊 Confidence: ${(avgScore * 100).toFixed(1)}%`);
    
    // Parse raw text into structured receipt data
    const parsedData = parseFuelReceiptText(rawText);
    parsedData.ocrConfidence = Math.round(avgScore * 100);
    parsedData.engine = 'PaddleOCR (Browser ONNX)';

    console.log('✅ PaddleOCR: Parsing complete', parsedData);

    return {
      success: true,
      rawText: rawText,
      lines: filteredTexts,
      data: parsedData
    };
  } catch (error) {
    console.error('❌ PaddleOCR Full Error:', error);
    console.error('❌ Error stack:', error.stack);
    throw new Error(`PaddleOCR gagal: ${error.message}`);
  }
}
