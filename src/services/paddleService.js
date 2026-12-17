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
    
    // Dynamically import to avoid loading at app start
    const { default: Ocr } = await import('@gutenye/ocr-browser');
    
    ocrInstance = await Ocr.create({
      models: {
        detectionPath: '/models/det.onnx',
        recognitionPath: '/models/rec.onnx',
        // dictionaryPath optional for Chinese models
      }
    });
    
    console.log('✅ PaddleOCR ONNX ready');
  }
  return ocrInstance;
}

/**
 * Convert image source to format acceptable by @gutenye/ocr-browser
 */
async function prepareImageSource(imageSource) {
  // @gutenye/ocr-browser accepts:
  // 1. URL string (http://, https://, blob:, data:)
  // 2. ImageData object { data: Uint8Array | Uint8ClampedArray, width, height }
  
  if (typeof imageSource === 'string') {
    // For blob: or data: URLs, return as-is
    if (imageSource.startsWith('blob:') || imageSource.startsWith('data:')) {
      return imageSource;
    }
    // For http/https, also return as-is
    if (imageSource.startsWith('http')) {
      return imageSource;
    }
  }
  
  // If it's a File or Blob, convert to blob URL
  if (imageSource instanceof Blob || imageSource instanceof File) {
    return URL.createObjectURL(imageSource);
  }
  
  return imageSource;
}

/**
 * Extract fuel receipt data using PaddleOCR ONNX in browser
 */
export async function extractFuelReceiptWithPaddle(imageBase64OrUrl) {
  try {
    // Get OCR instance
    const ocr = await getOcrInstance();
    
    // Prepare image source
    const imageSource = await prepareImageSource(imageBase64OrUrl);
    
    // Run OCR
    console.log('🔍 Running PaddleOCR on image...');
    const result = await ocr.detect(imageSource);
    
    if (!result || !result.texts || result.texts.length === 0) {
      throw new Error('PaddleOCR tidak dapat membaca teks dari gambar');
    }
    
    // Extract text from result
    // result.texts is array of { text, score, frame }
    const rawText = result.texts.map(item => item.text).join('\n');
    const avgScore = result.texts.reduce((sum, item) => sum + (item.score || 0), 0) / result.texts.length;
    
    console.log('✅ OCR Result:', rawText);
    
    // Parse raw text into structured receipt data
    const parsedData = parseFuelReceiptText(rawText);
    parsedData.ocrConfidence = Math.round(avgScore * 100);
    parsedData.engine = 'PaddleOCR (Browser ONNX)';

    return {
      success: true,
      rawText: rawText,
      lines: result.texts,
      data: parsedData
    };
  } catch (error) {
    console.error('❌ PaddleOCR Error:', error);
    throw new Error(`PaddleOCR gagal: ${error.message}`);
  }
}
