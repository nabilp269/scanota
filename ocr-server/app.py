import base64
import io
import os
from typing import Any

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel
from rapidocr_onnxruntime import RapidOCR

app = FastAPI(title="FuelScan PaddleOCR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inisialisasi sekali saat server menyala agar proses scan berikutnya cepat
ocr_engine = RapidOCR()


class OcrRequest(BaseModel):
    image: str


def to_serializable(value: Any) -> Any:
    if isinstance(value, np.ndarray):
        return value.tolist()
    if isinstance(value, (np.floating, np.integer)):
        return value.item()
    if isinstance(value, list):
        return [to_serializable(v) for v in value]
    return value


@app.get("/")
def health_check():
    return {"success": True, "service": "FuelScan PaddleOCR (RapidOCR ONNX)", "status": "online"}


@app.post("/api/ocr-paddle")
def ocr_paddle(payload: OcrRequest):
    image_data = (payload.image or "").strip()
    if not image_data:
        raise HTTPException(status_code=400, detail="Gambar tidak ditemukan.")

    if image_data.startswith("data:") and "," in image_data:
        image_data = image_data.split(",", 1)[1]

    try:
        img_bytes = base64.b64decode(image_data)
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        img_np = np.array(img)
    except Exception as exc:
        return {"success": False, "error": f"Gambar tidak valid: {exc}"}

    try:
        result, _ = ocr_engine(img_np)
        if not result:
            return {"success": True, "text": "", "lines": [], "boxes": [], "confidence": 0}

        lines = [item[1] for item in result]
        boxes = []
        scores = []
        for item in result:
            box = to_serializable(item[0]) if len(item) > 0 else []
            text = str(item[1]) if len(item) > 1 else ""
            score = float(item[2]) if len(item) > 2 else 0.9
            scores.append(score)
            boxes.append({"box": box, "text": text, "score": score})

        avg_conf = round(sum(scores) / len(scores) * 100) if scores else 90
        return {
            "success": True,
            "text": "\n".join(lines),
            "lines": lines,
            "boxes": boxes,
            "confidence": avg_conf,
        }
    except Exception as exc:
        return {"success": False, "error": str(exc)}


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", 7860))
    uvicorn.run("app:app", host="0.0.0.0", port=port)

