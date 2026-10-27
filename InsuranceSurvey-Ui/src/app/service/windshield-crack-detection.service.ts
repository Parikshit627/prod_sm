import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WindshieldDamage {
  id: number;
  type: string;
  zone?: string;
  confidence?: number;
  length_pct_of_width?: number;
  span_pct_of_width?: number;
  touches_edge?: boolean;
  flags?: string[];
}

export interface WindshieldAnalysisResult {
  model_version?: string;
  backend?: string;

  image?: {
    width: number;
    height: number;
  };

  quality?: {
    ok: boolean;
    issues: string[];
    sharpness?: number;
    brightness?: number;
    glare_ratio?: number;
  };

  damage_detected: boolean;

  severity?: {
    grade: string;
    reasons: string[];
    recommendation: string;
    total_length_pct?: number;
  };

  num_damage_points: number;
  damage: WindshieldDamage[];

  needs_human_review?: boolean;
  review_reasons?: string[];
  processing_ms?: number;

  annotated_image_jpeg_base64?: string;
}

@Injectable({
  providedIn: 'root',
})
export class WindshieldCrackDetectionService {
  private readonly apiUrl = 'http://127.0.0.1:8080/v1/windshield/analyze';

  constructor(private http: HttpClient) {}

  analyzeImage(file: File): Observable<WindshieldAnalysisResult> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.http.post<WindshieldAnalysisResult>(
      `${this.apiUrl}?include_image=true`,
      formData,
      {
        headers: {
          'X-Skip-Loader': 'true',
        },
      },
    );
  }
}
