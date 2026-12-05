import { PoseResult } from './pose.service';
import { AIDetectionRaw } from './Ai_nhanbietloai';
import { OCRResult } from './ocr.service';

export interface BehaviorRule {
  name: string;
  type: 'normal' | 'abnormal';
  confidence?: number;
  description?: string;
  condition: (pose: PoseResult, ai: AIDetectionRaw[], ocr: OCRResult[]) => boolean;
}

// 🔥 CONFIG CHUNG
const FRAME_4S = 8; // 0.5s/frame => 8 frames = 4s
const MIN_ACTIVE_FRAMES = 6; // ~75% thời gian phải active
const MOVE_THRESHOLD = 0.12; // đã normalize ở PoseService

export const BEHAVIOR_RULES: BehaviorRule[] = [

  // =========================
  // 1. ÓI / NÔN MỬA
  // =========================
  {
    name: 'Ói / nôn mửa',
    type: 'abnormal',
    confidence: 0.85,
    description: 'Co bóp mạnh + há miệng liên tục 4 giây',
    condition: (pose, ai) => {

      const hasPet = ai.some(x => x.class === 'dog' || x.class === 'cat');
      if (!hasPet) return false;

      const history = pose.history?.slice(-FRAME_4S) ?? [];

      const nose = pose.keypoints[0];
      const mouthL = pose.keypoints[9];
      const mouthR = pose.keypoints[10];

      let isMouthOpen = false;

      if (nose && mouthL && mouthR) {
        const mouthY = (mouthL.y + mouthR.y) / 2;
        isMouthOpen = Math.abs(nose.y - mouthY) > 0.08;
      }

      const activeFrames = history.filter(h => h.movementSpeed > MOVE_THRESHOLD).length;

      return (pose.posture === 'lying' || pose.posture === 'sitting') &&
             isMouthOpen &&
             activeFrames >= MIN_ACTIVE_FRAMES;
    }
  },

  // =========================
  // 2. CO GIẬT
  // =========================
  {
    name: 'Co giật',
    type: 'abnormal',
    confidence: 0.9,
    description: 'Phát hiện cử động mạnh lặp đi lặp lại',
    condition: (pose, ai) => {
      const hasPet = ai.some(x => x.class === 'dog' || x.class === 'cat');
      if (!hasPet) return false;
      
      // Giảm ngưỡng xuống 0.01 để bắt được cả những cử động cực nhẹ
      // Nhận diện tức thì dựa trên tốc độ chuyển động của frame hiện tại
      return pose.movementSpeed > 0.01;
    }
  },

  // =========================
  // 3. HUNG HĂNG
  // =========================
  {
    name: 'Hung hăng',
    type: 'abnormal',
    confidence: 0.9,
    description: 'Cử động cực mạnh + đổi tư thế liên tục',
    condition: (pose, ai) => {

      const hasPet = ai.some(x => x.class === 'dog' || x.class === 'cat');
      if (!hasPet) return false;

      const history = pose.history?.slice(-FRAME_4S) ?? [];

      const activeFrames = history.filter(h => h.movementSpeed > 0.2).length;
      const postureChanges = new Set(history.map(h => h.posture)).size;

      return activeFrames >= MIN_ACTIVE_FRAMES && postureChanges >= 2;
    }
  },

  // =========================
  // 4. ĐÁNH NHAU
  // =========================
  {
    name: 'Đánh nhau',
    type: 'abnormal',
    confidence: 0.95,
    description: 'Phát hiện 2 thú cưng trở lên có hành vi xô xát hoặc chuyển động mạnh tức thì',
    condition: (pose, ai) => {

      const pets = ai.filter(x => x.class === 'dog' || x.class === 'cat');

      // Chỉ cần thấy từ 2 con trở lên là bắt đầu xét điều kiện cử động
      if (pets.length < 2) return false;

      // Lấy 3 frame gần nhất (~1.5 giây) để kiểm tra nhanh
      const history = pose.history?.slice(-3) ?? [];
      const threshold = 0.08; // Ngưỡng tốc độ nhạy để nhận diện "cử động mạnh"

      const isMovingNow = pose.movementSpeed > threshold;
      const hasMovedRecently = history.some(h => h.movementSpeed > threshold);

      // "Nhận luôn" nếu frame hiện tại hoặc lịch sử cực ngắn có biến động
      return isMovingNow || hasMovedRecently;
    }
  },

  // =========================
  // 5. SỔ MŨI / GẬT ĐẦU
  // =========================
  {
    name: 'Sổ mũi',
    type: 'abnormal',
    confidence: 0.7,
    description: 'Gật đầu liên tục trong 4 giây, có dị thể dưới miệng',
    condition: (pose, ai) => {

      const hasPet = ai.some(x => x.class === 'dog' || x.class === 'cat');
      if (!hasPet) return false;

      const history = pose.history?.slice(-FRAME_4S) ?? [];

      let count = 0;

      for (let i = 1; i < history.length; i++) {
        const prev = history[i-1].keypoints[0]?.y;
        const curr = history[i].keypoints[0]?.y;

        if (prev && curr && Math.abs(curr - prev) > 0.08) {
          count++;
        }
      }

      return count >= 3; // phải lắc nhiều lần
    }
  },

  // =========================
  // 6. CHẢY NƯỚC DÃI
  // =========================
  {
    name: 'Chảy nước dãi',
    type: 'abnormal',
    confidence: 0.7,
    description: 'Nằm im bất thường trong 4 giây',
    condition: (pose, ai) => {

      const hasPet = ai.some(x => x.class === 'dog' || x.class === 'cat');
      if (!hasPet) return false;

      const history = pose.history?.slice(-FRAME_4S) ?? [];

      const stillFrames = history.filter(h => h.movementSpeed < 0.01).length;

      return pose.posture === 'lying' && stillFrames >= FRAME_4S;
    }
  }

];