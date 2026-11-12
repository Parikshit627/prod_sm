import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { API_URL } from 'src/url/api.url';

export interface ExtractedField {
  key: string;
  value: string;
}

export interface DocumentOcrResult {
  image_url?: string;
  card_type?: string;
  identified_card_name?: string;
  orientation_issue?: string;
  is_authentic?: boolean;
  authenticity_reasoning?: string;
  fields: ExtractedField[];
}

export interface DocumentOcrEvent {
  filename?: string;
  index?: number;
  total?: number;
  workflow?: string;
  result?: DocumentOcrResult;
  errors?: number;
  succeeded?: number;
  session_id?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DocumentAiService {
  private readonly baseUrl = `${API_URL.aiApi}/api/v1`;

  constructor(private http: HttpClient) {}

  extractDocument(file: File, category: string): Observable<DocumentOcrEvent> {
    const formData = new FormData();

    formData.append('images', file);

    const metadata = {
      files: [
        {
          filename: file.name,
          category,
          fields: [],
          pdf_type: null,
        },
      ],
    };

    formData.append('file_metadata', JSON.stringify(metadata));

    return new Observable<DocumentOcrEvent>((observer) => {
      this.http
        .post<{
          session_id: string;
          total_images: number;
        }>(`${this.baseUrl}/workflows/document_ocr`, formData)
        .subscribe({
          next: (response) => {
            const sessionId = response.session_id;

            if (!sessionId) {
              observer.error(new Error('No session ID returned by OCR API'));
              return;
            }

            const eventSource = new EventSource(
              `${this.baseUrl}/workflows/document_ocr/stream/${sessionId}`,
            );

            eventSource.addEventListener('result', (event: MessageEvent) => {
              try {
                const data = JSON.parse(event.data) as DocumentOcrEvent;
                observer.next(data);
              } catch (error) {
                observer.error(error);
                eventSource.close();
              }
            });

            eventSource.addEventListener('done', (event: MessageEvent) => {
              try {
                const data = JSON.parse(event.data) as DocumentOcrEvent;
                observer.next(data);
                eventSource.close();
                observer.complete();
              } catch (error) {
                observer.error(error);
                eventSource.close();
              }
            });

            eventSource.onerror = () => {
              eventSource.close();
              observer.error(
                new Error('Could not receive the OCR analysis stream'),
              );
            };
          },
          error: (error) => observer.error(error),
        });
    });
  }
}
