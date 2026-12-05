import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AiDetectionService, AIDetectionRaw } from './AI/Ai_nhanbietloai';
import { PoseService } from './AI/pose.service';
import { BehaviorEngine, BehaviorResult } from './AI/behavior-engine';
import { OCRService, OCRResult } from './AI/ocr.service';
import { CageService, ChuongDTO } from '../../../../services/cage.service';
import { HanhviService, ThemHanhViDTO } from '../../../../services/hanhvi.service'; 

@Component({
  selector: 'app-camera-ai',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './camera.html',
  styleUrl: './camera.css'
})
export class CameraAIComponent implements OnInit, OnDestroy {

  @ViewChild('cameraFeed') cameraFeed!: ElementRef<HTMLImageElement>;

  ipAddress: string = '192.168.1.';
  port: string = '4747';
  streamUrl: string = '';
  isStreaming: boolean = false;

  private isDetecting: boolean = false;
  private lastOCRTime = 0;

  activePredictions: AIDetectionRaw[] = [];
  private ocrPredictions: AIDetectionRaw[] = [];

  detections: BehaviorResult[] = [];
  private behaviorCooldownMap = new Map<string, number>();

  currentStatus: string = 'Đang chờ kết nối...';

  // ✅ DANH SÁCH CHUỒNG
  cageList: string[] = [];

  // ✅ LƯU OCR RESULT (fix lỗi TS + dùng cho BehaviorEngine)
  private latestOCRResults: OCRResult[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private aiService: AiDetectionService,
    private poseService: PoseService,
    private behaviorEngine: BehaviorEngine,
    private ocrService: OCRService,
    private cageService: CageService,
    private hanhviService: HanhviService 
  ) {}

  // =========================
  // INIT
  // =========================
  async ngOnInit(): Promise<void> {
    const savedIp = localStorage.getItem('last_droidcam_ip');
    if (savedIp) this.ipAddress = savedIp;

    this.currentStatus = '⏳ Đang tải AI...';

    await this.aiService.loadModel();
    await this.ocrService.init();

    this.cageService.getAll().subscribe((res: ChuongDTO[]) => {
      this.cageList = res.map(c => c.tenChuong.toUpperCase());
      console.log('📦 Cage list:', this.cageList);
    });

    this.currentStatus = '✅ AI đã sẵn sàng';
  }

  // =========================
  // START CAMERA
  // =========================
  async startCamera() {
    if (!this.ipAddress) return;

    localStorage.setItem('last_droidcam_ip', this.ipAddress);

    this.streamUrl = `http://${this.ipAddress}:${this.port}/video`;
    this.isStreaming = true;

    this.currentStatus = '🟢 Đang giám sát trực tuyến';
    this.isDetecting = true;

    setTimeout(() => this.predictWithAI(), 1000);
  }

  // =========================
  // STOP CAMERA
  // =========================
  stopCamera() {
    this.isStreaming = false;
    this.isDetecting = false;
    this.streamUrl = '';

    this.activePredictions = [];
    this.detections = [];
    this.ocrPredictions = [];
    this.latestOCRResults = [];

    this.currentStatus = '🔴 Đã ngắt kết nối';
  }

  // =========================
  // AI LOOP
  // =========================
  async predictWithAI() {
    if (!this.isDetecting || !this.isStreaming) return;

    try {
      const img = this.cameraFeed?.nativeElement;

      if (img && img.complete && img.naturalWidth !== 0) {

        // ===== AI DETECT =====
        const result = await this.aiService.detect(img);

        // ===== POSE =====
        const poseResult = await this.poseService.detectPose(img);

        // ===== BEHAVIOR =====
        const behaviorResults = this.behaviorEngine.analyze(
          result,
          poseResult,
          this.latestOCRResults // ✅ FIX LỖI
        );

        behaviorResults.forEach(b => {

          if (b.type === 'abnormal') {
            // Nếu không có cageId, mặc định là MC001 để luôn lưu xuống DB
            const targetCage = b.cageId || 'MC001';
            if (this.shouldSendBehavior(b.behavior, targetCage)) {
              this.sendBehavior(b);
            }
          }
        });

        // merge AI + OCR boxes
        this.activePredictions = [...result, ...this.ocrPredictions];

        if (behaviorResults.length > 0) {
          this.detections.unshift(...behaviorResults);
          this.detections = this.behaviorEngine.filterDuplicate(this.detections);
        }

        // ================= OCR =================
        // Tăng tần suất quét lên 2 giây một lần để nhận diện nhanh hơn
        if (Date.now() - this.lastOCRTime > 2000) {
          this.lastOCRTime = Date.now();
        
          this.ocrService.recognizeText(img).then(results => {
        
            let bestCage: string | null = null;
            let bestBox: [number, number, number, number] | null = null;
        
            // ===== TÌM CHUỒNG TỐT NHẤT =====
            results.forEach(r => {
        
              const normalized = this.normalizeText(r.text);
              const match = this.findBestMatch(normalized);
        
              if (match) {
                bestCage = match;
                bestBox = r.bbox;
              }
            });
        
            // ===== RESET =====
            this.ocrPredictions = [];
            this.latestOCRResults = [];
        
            // ===== NẾU TÌM ĐƯỢC CHUỒNG =====
            if (bestCage && bestBox) {
        
              // 👉 lưu cho behavior-engine
              this.latestOCRResults = [{
                text: bestCage,
                bbox: bestBox
              }];
        
              // 👉 vẽ box TEXT
              this.ocrPredictions = [{
                class: 'text',
                score: 1,
                bbox: bestBox
              }];
        
              // 👉 tránh spam log (chỉ log nếu khác trước đó)
              const lastLog = this.detections[0];
        
              if (!lastLog || lastLog.detail !== bestCage) {
                this.detections.unshift({
                  time: Date.now(),
                  behavior: '📄 Nhận diện chuồng',
                  type: 'normal',
                  confidence: 1,
                  detail: bestCage
                });
              }
            }
        
            // ===== UPDATE UI =====
            this.activePredictions = [
              ...this.activePredictions.filter(p => p.class !== 'text'),
              ...this.ocrPredictions
            ];
        
            this.cdr.detectChanges();
          });
        }

        if (this.detections.length > 50) {
          this.detections.splice(50);
        }

        this.cdr.detectChanges();
      }

    } catch (error) {
      console.error('❌ AI Detection Error:', error);
      this.activePredictions = [];
    }

    if (this.isDetecting) {
      setTimeout(() => this.predictWithAI(), 500);
    }
  }

  // =========================
  // NORMALIZE TEXT
  // =========================
  private normalizeText(text: string): string {
    let t = text.toUpperCase();

    t = t
      .replace(/O/g, '0')
      .replace(/I/g, '1')
      .replace(/S/g, '5')
      .replace(/B/g, '8');

    t = t.replace(/[^A-Z0-9]/g, '');

    const match = t.match(/M?C?\d{2,4}/);
    if (!match) return '';

    let code = match[0];

    if (!code.startsWith('MC')) {
      code = 'MC' + code.replace(/^[A-Z]*/, '');
    }

    const digits = code.replace(/[^0-9]/g, '').slice(-3);

    return 'MC' + digits.padStart(3, '0');
  }

  // =========================
  // FUZZY MATCH
  // =========================
  private findBestMatch(text: string): string | null {
    if (!text) return null;

    let bestMatch: string | null = null;
    let bestScore = 0;

    for (const cage of this.cageList) {
      const score = this.similarity(text, cage);

      if (score > bestScore) {
        bestScore = score;
        bestMatch = cage;
      }
    }

    // Hạ ngưỡng tin cậy xuống 0.5 để dễ dàng chấp nhận các kết quả gần đúng
    return bestScore > 0.5 ? bestMatch : null;
  }

  private similarity(a: string, b: string): number {
    const distance = this.levenshtein(a, b);
    return 1 - distance / Math.max(a.length, b.length);
  }

  private levenshtein(a: string, b: string): number {
    const matrix = [];

    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        matrix[i][j] = b[i - 1] === a[j - 1]
          ? matrix[i - 1][j - 1]
          : Math.min(
              matrix[i - 1][j - 1] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j] + 1
            );
      }
    }
    

    return matrix[b.length][a.length];
  }

  private shouldSendBehavior(name: string, cageId: string, cooldown = 10000): boolean {
    // Dùng key kết hợp giữa mã chuồng và tên hành vi để tránh spam
    const key = `${cageId}_${name}`;
    const now = Date.now();
    const last = this.behaviorCooldownMap.get(key);
  
    if (!last || now - last > cooldown) {
      this.behaviorCooldownMap.set(key, now);
      return true;
    }
  
    return false; 
  }

  private sendBehavior(b: BehaviorResult) {

    // Sử dụng b.cageId nếu có, nếu không thì dùng mặc định 'MC001'
    const dto: ThemHanhViDTO = {
      tenChuong: b.cageId || 'MC001', 
      maPhieuGui: 0,       // Backend sẽ tự tìm MaPhieuGui đang hoạt động dựa trên tenChuong
      tenHanhVi: b.behavior,
      loai: b.type,
      thoiGianBatDau: new Date(),
      thoiLuong: 4,
      doTinCay: b.confidence,
      mucDo: b.type === 'abnormal' ? 'Cảnh báo' : 'Bình thường',
      duLieuRaw: JSON.stringify(b)
    };
  
    this.hanhviService.add(dto).subscribe({
      next: () => console.log('✅ Saved behavior'),
      error: err => console.error('❌ Save error', err)
    });
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }
}