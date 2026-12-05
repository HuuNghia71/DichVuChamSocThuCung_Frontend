import { Injectable } from '@angular/core';
import Tesseract, { Worker, PSM } from 'tesseract.js';

export interface OCRResult {
  text: string;
  bbox: [number, number, number, number];
}

@Injectable({
  providedIn: 'root'
})
export class OCRService {

  private worker!: Worker;
  private isReady = false;

  async init() {
    if (this.isReady) return;

    this.worker = await Tesseract.createWorker('eng');

    await this.worker.setParameters({
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
      tessedit_pageseg_mode: PSM.SINGLE_LINE
    });

    this.isReady = true;
    console.log('✅ OCR Worker Ready');
  }

  async recognizeText(image: HTMLImageElement): Promise<OCRResult[]> {
    try {

      if (!this.isReady) {
        await this.init();
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return [];

      // Mở rộng vùng quét hơn (80% chiều ngang, 30% chiều dọc) để dễ bắt được chữ hơn
      const cropX = image.naturalWidth * 0.1;
      const cropY = image.naturalHeight * 0.02; 
      const cropW = image.naturalWidth * 0.8;
      const cropH = image.naturalHeight * 0.3;

      const scale = 3; // ✅ tăng độ nét

      canvas.width = cropW * scale;
      canvas.height = cropH * scale;

      ctx.drawImage(
        image,
        cropX, cropY, cropW, cropH,
        0, 0, canvas.width, canvas.height
      );

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Chuyển về ảnh xám nhưng không cắt ngưỡng cứng để Tesseract tự xử lý thông minh hơn
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.3 * data[i] + 0.59 * data[i+1] + 0.11 * data[i+2];
        data[i] = data[i+1] = data[i+2] = gray;
      }

      ctx.putImageData(imgData, 0, 0);

      const result = await this.worker.recognize(canvas);

      const raw = result.data.text || '';
      console.log('OCR RAW:', raw);

      const clean = raw.replace(/[^A-Z0-9]/g, '');

      // ❗ KHÔNG match regex nữa
      return [{
        text: clean,
        bbox: [cropX, cropY, cropW, cropH]
      }];

    } catch (err) {
      console.error('OCR Error:', err);
      return [];
    }
  }
}