  import { Injectable } from '@angular/core';
  import { Pose } from '@mediapipe/pose';

  /**
   * Dữ liệu 1 frame pose
   */
  export interface PoseResult {
    keypoints: any[];
    posture: 'standing' | 'sitting' | 'lying' | 'unknown';
    movementSpeed: number;
    timestamp: number;
    history: PoseResult[];
  }

  @Injectable({
    providedIn: 'root'  
  })
  export class PoseService {

    private pose!: Pose;

    private lastKeypoints: any[] | null = null;
    private lastTime = Date.now();
    private resolveCurrentPose: ((value: PoseResult) => void) | null = null;
    
    // lịch sử để phân tích hành vi theo thời gian
    history: PoseResult[] = [];

    constructor() {
      this.initPose();
    }

    // =========================
    // INIT MEDIAPIPE POSE
    // =========================
    private initPose() {

      this.pose = new Pose({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
      });

      this.pose.setOptions({
        modelComplexity: 1,
        smoothLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      // Đăng ký listener một lần duy nhất
      this.pose.onResults((results) => {
        const keypoints = results.poseLandmarks || [];
        const posture = this.detectPosture(keypoints);
        const speed = this.calculateMovementSpeed(keypoints);

        const result: PoseResult = {
          keypoints,
          posture,
          movementSpeed: speed,
          timestamp: Date.now(),
          history: [...this.history]
        };

        this.updateHistory(result);

        if (this.resolveCurrentPose) {
          this.resolveCurrentPose(result);
          this.resolveCurrentPose = null;
        }
      });
    }

    // =========================
    // MAIN DETECT FUNCTION
    // =========================
    async detectPose(input: HTMLImageElement | HTMLVideoElement): Promise<PoseResult> {
      return new Promise((resolve) => {
        this.resolveCurrentPose = resolve;
        
        // Gửi ảnh sang MediaPipe
        this.pose.send({ image: input as any }).catch(err => {
          console.error("MediaPipe Send Error:", err);
          resolve(this.getDefaultResult());
        });

        // Safety timeout: Nếu sau 1.5s AI không phản hồi, tự giải phóng để vòng lặp tiếp tục
        setTimeout(() => {
          if (this.resolveCurrentPose) {
            resolve(this.getDefaultResult());
            this.resolveCurrentPose = null;
          }
        }, 1500);
      });
    }

    private getDefaultResult(): PoseResult {
      return {
        keypoints: [],
        posture: 'unknown',
        movementSpeed: 0,
        timestamp: Date.now(),
        history: [...this.history]
      };
    }

    // =========================
    // POSTURE DETECTION
    // =========================
    private detectPosture(
      keypoints: any[]
    ): 'standing' | 'sitting' | 'lying' | 'unknown' {

      if (!keypoints || keypoints.length === 0) return 'unknown';

      const nose = keypoints[0];
      const leftHip = keypoints[23];
      const rightHip = keypoints[24];

      if (!nose || !leftHip || !rightHip) return 'unknown';

      const avgHipY = (leftHip.y + rightHip.y) / 2;

      // logic đơn giản
      if (nose.y > avgHipY) return 'lying';

      if (Math.abs(nose.y - avgHipY) < 0.1) return 'sitting';

      return 'standing';
    }

    // =========================
    // MOVEMENT SPEED
    // =========================
    private calculateMovementSpeed(keypoints: any[]): number {

      if (!this.lastKeypoints) {
        this.lastKeypoints = keypoints;
        this.lastTime = Date.now();
        return 0;
      }
    
      let movement = 0;
      let validPoints = 0;
    
      for (let i = 0; i < keypoints.length; i++) {
    
        const prev = this.lastKeypoints[i];
        const curr = keypoints[i];
    
        if (prev && curr) {
    
          // 👉 CHỈ tính nếu điểm đủ tin cậy
          if (curr.visibility > 0.5 && prev.visibility > 0.5) {
    
            const dx = curr.x - prev.x;
            const dy = curr.y - prev.y;
    
            movement += Math.sqrt(dx * dx + dy * dy);
            validPoints++;
          }
        }
      }
    
      this.lastKeypoints = keypoints;
      this.lastTime = Date.now();
    
      if (validPoints === 0) return 0;
    
      // 👉 Chuẩn hóa để tránh rung camera
      return movement / validPoints;
    }

    // =========================
    // HISTORY MANAGEMENT
    // =========================
    private updateHistory(result: PoseResult) {

      this.history.push(result);

      // giữ tối đa 60 frame (~120s nếu 2s/frame)
      if (this.history.length > 60) {
        this.history.shift();
      }
    }

    // =========================
    // GET POSTURE DURATION
    // =========================
    getPostureDuration(posture: string): number {

      let count = 0;

      for (let i = this.history.length - 1; i >= 0; i--) {

        if (this.history[i].posture === posture) {
          count++;
        } else {
          break;
        }
      }

      return count * 2; // giả sử mỗi frame = 2 giây
    }

    // =========================
    // GET FULL HISTORY (cho behavior-engine)
    // =========================
    getHistory(): PoseResult[] {  
      return this.history;
    }
  }