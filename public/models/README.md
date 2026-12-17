# PaddleOCR ONNX Models

This folder contains PaddleOCR models in ONNX format for browser-based OCR.

## Required Models

You need to download the following ONNX models from @gutenye/ocr-browser:

1. **det.onnx** - Detection model (finds text regions)
2. **rec.onnx** - Recognition model (reads text characters)  
3. **cls.onnx** - Classification model (text orientation)

## Download Instructions

### Option 1: Automatic Download (Recommended)
Run this command to download all models automatically:

```bash
npm run download-models
```

### Option 2: Manual Download
Download from the official @gutenye/ocr-browser repository:

**English Models (smaller, faster):**
- Det: https://github.com/gutenye/ocr.js/raw/main/packages/ocr-browser/public/models/en/det.onnx
- Rec: https://github.com/gutenye/ocr.js/raw/main/packages/ocr-browser/public/models/en/rec.onnx
- Cls: https://github.com/gutenye/ocr.js/raw/main/packages/ocr-browser/public/models/en/cls.onnx

**Chinese Models (better for mixed text):**
- Det: https://github.com/gutenye/ocr.js/raw/main/packages/ocr-browser/public/models/ch/det.onnx
- Rec: https://github.com/gutenye/ocr.js/raw/main/packages/ocr-browser/public/models/ch/rec.onnx
- Cls: https://github.com/gutenye/ocr.js/raw/main/packages/ocr-browser/public/models/ch/cls.onnx

Place the downloaded models directly in this folder (`public/models/`).

## Model Sizes (Approximate)
- det.onnx: ~3MB
- rec.onnx: ~8MB
- cls.onnx: ~1.5MB
- **Total: ~12.5MB**

## Notes
- Models are loaded lazily (only when first used)
- Models are cached by the browser after first download
- For Indonesian receipts, English models work well and are smaller
