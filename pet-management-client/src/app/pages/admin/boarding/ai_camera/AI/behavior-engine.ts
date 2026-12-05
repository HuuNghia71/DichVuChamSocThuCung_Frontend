import { Injectable } from '@angular/core';
import { PoseResult } from './pose.service';
import { AIDetectionRaw } from './Ai_nhanbietloai';
import { BEHAVIOR_RULES } from './behavior-rules';
import { OCRResult } from './ocr.service'; // Import OCRResult

export interface BehaviorResult {
  time: number;
  behavior: string;
  type: 'normal' | 'abnormal';
  confidence: number;
  detail: string;
  cageId?: string; // Thêm mã chuồng vào kết quả hành vi
}

@Injectable({
  providedIn: 'root'
})
export class BehaviorEngine {

  // =========================
  // MAIN ENGINE FUNCTION
  // =========================
  analyze(
    aiData: AIDetectionRaw[],
    pose: PoseResult,
    ocrResults: OCRResult[] // Thêm tham số kết quả OCR
  ): BehaviorResult[] {

    const results: BehaviorResult[] = [];

    if (!pose || !aiData) return results;

    // Lấy mã chuồng từ kết quả OCR (giả định OCR đọc mã chuồng ở vùng cố định)
    const detectedCageId = ocrResults.length > 0 ? ocrResults[0].text : undefined;

    // =========================
    // APPLY RULES
    // =========================
    for (const rule of BEHAVIOR_RULES) {

      try {
        const matched = rule.condition(pose, aiData, ocrResults); // Truyền ocrResults vào điều kiện

        if (matched) {
          results.push({
            time: Date.now(),
            behavior: rule.name,
            type: rule.type,
            confidence: rule.confidence ?? 0.8,
            detail: rule.description ?? '',
            cageId: detectedCageId // Gán mã chuồng vào kết quả
          });
        }

      } catch (err) {
        console.error('Rule error:', rule.name, err);
      }
    }

    return results;
  }

  // =========================
  // OPTIONAL: FILTER DUPLICATES
  // =========================
  filterDuplicate(results: BehaviorResult[]): BehaviorResult[] {

    const map = new Map<string, BehaviorResult>();

    for (const r of results) {
      map.set(r.behavior, r);
    }

    return Array.from(map.values());
  }

  // =========================
  // OPTIONAL: GET SUMMARY
  // =========================
  summarize(results: BehaviorResult[]) {

    return {
      total: results.length,
      abnormal: results.filter(r => r.type === 'abnormal').length,
      normal: results.filter(r => r.type === 'normal').length
    };
  }
} 