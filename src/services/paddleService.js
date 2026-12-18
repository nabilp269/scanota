/**
 * PaddleOCR Service (PythonAnywhere RapidOCR Backend) for Fuel Receipts
 */
import { parseFuelReceiptText } from './spbuParser.js';

function fileOrBlobToBase64(source) {
  return new Promise((resolve, reject) => {
    if (typeof source === 'string') {
      return resolve(source);
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(source);
  });
}

export async function extractFuelReceiptWithPaddle(imageBase64OrUrl) {
  try {
    const imageBase64 = await fileOrBlobToBase64(imageBase64OrUrl);
    const apiUrl = import.meta.env.DEV
      ? '/api/ocr-paddle'
      : 'https://pythonanywhere.com';

    console.log('🔍 Mengirim gambar ke PaddleOCR PythonAnywhere...');
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageBase64 })
    });

    if (!response.ok) {
      throw new Error(`Server OCR merespons dengan status ${response.status}`);
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'PaddleOCR gagal membaca gambar');
    }

    const rawText = result.text || '';
    if (!rawText.trim()) {
      throw new Error('Tidak ada teks yang terdeteksi pada gambar struk');
    }

    const parsedData = parseFuelReceiptText(rawText);
    parsedData.ocrConfidence = result.confidence || 90;
    parsedData.engine = 'PaddleOCR (PythonAnywhere)';

    return {
      success: true,
      rawText: rawText,
      lines: result.lines || [],
      data: parsedData
    };
  } catch (error) {
    console.error('❌ PaddleOCR Error:', error);
    throw new Error(`PaddleOCR gagal: ${error.message}`);
  }
}
