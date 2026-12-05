import { Injectable } from '@angular/core';
import '@tensorflow/tfjs-backend-webgl';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

/**
 * Kết quả nhận diện vật thể (RAW AI LAYER)
 * 👉 Chỉ dùng để truyền sang behavior-engine
 */
export interface AIDetectionRaw {
  class: 'dog' | 'cat' | 'person' | string;
  score: number;
  bbox: [number, number, number, number];
}

@Injectable({
  providedIn: 'root'
})
export class AiDetectionService {

  private model: cocoSsd.ObjectDetection | null = null;

  /**
   * Load model COCO-SSD (1 lần khi app chạy)
   */
  async loadModel(): Promise<void> {
    try {
      await tf.setBackend('webgl');
      await tf.ready();

      this.model = await cocoSsd.load();

      console.log('✅ COCO-SSD model loaded');
    } catch (error) {
      console.error('❌ Load model failed:', error);
    }
  }

  /**
   * Nhận diện vật thể từ camera frame
   * 👉 CHỈ detect, KHÔNG xử lý hành vi
   */
  async detect(image: HTMLImageElement): Promise<AIDetectionRaw[]> {
    if (!this.model) {
      console.warn('⚠️ Model chưa load');
      return [];
    }

    try {
      const predictions = await this.model.detect(image);

      return predictions
        .filter(p =>
          ['dog', 'cat', 'person'].includes(p.class) &&
          p.score > 0.5
        )
        .map(p => ({
          class: p.class,
          score: p.score,
          bbox: p.bbox
        }));

    } catch (error) {
      console.error('❌ Detection error:', error);
      return [];
    }
  }
}