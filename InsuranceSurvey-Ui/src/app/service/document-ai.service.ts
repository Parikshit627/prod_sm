import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { API_URL } from 'src/url/api.url';
import { Subscription } from 'rxjs';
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
      let postSubscription: Subscription | undefined;
      let eventSource: EventSource | undefined;

      let cancelled = false;

      // Close the SSE connection safely.
      const closeEventSource = () => {
        if (eventSource) {
          eventSource.close();
          eventSource = undefined;
        }
      };

      // Upload document and create OCR session.
      postSubscription = this.http
        .post<{
          session_id: string;
          total_images: number;
        }>(`${this.baseUrl}/workflows/document_ocr`, formData)
        .subscribe({
          next: (response) => {
            // Ignore response if user already cancelled.
            if (cancelled || observer.closed) {
              return;
            }

            const sessionId = response.session_id;

            if (!sessionId) {
              observer.error(new Error('No session ID returned by OCR API'));
              return;
            }

            // Start SSE connection.
            eventSource = new EventSource(
              `${this.baseUrl}/workflows/document_ocr/stream/${sessionId}`,
            );

            // Receive extraction results.
            eventSource.addEventListener('result', (event: MessageEvent) => {
              if (cancelled || observer.closed) {
                return;
              }

              try {
                const data = JSON.parse(event.data) as DocumentOcrEvent;

                observer.next(data);
              } catch (error) {
                closeEventSource();
                observer.error(error);
              }
            });

            // Receive extraction completion.
            eventSource.addEventListener('done', (event: MessageEvent) => {
              if (cancelled || observer.closed) {
                return;
              }

              try {
                const data = JSON.parse(event.data) as DocumentOcrEvent;

                observer.next(data);

                closeEventSource();

                observer.complete();
              } catch (error) {
                closeEventSource();
                observer.error(error);
              }
            });

            // Handle SSE connection errors.
            eventSource.onerror = () => {
              if (cancelled || observer.closed) {
                closeEventSource();
                return;
              }

              closeEventSource();

              observer.error(
                new Error('Could not receive the OCR analysis stream'),
              );
            };
          },

          error: (error) => {
            if (!cancelled) {
              observer.error(error);
            }
          },
        });

      // IMPORTANT: Observable teardown.
      // Called automatically when component unsubscribes.
      return () => {
        cancelled = true;

        // Cancel pending HTTP upload/session request.
        postSubscription?.unsubscribe();

        // Close ongoing AI SSE connection.
        closeEventSource();

        console.log('OCR request cancelled and SSE connection closed.');
      };
    });
  }
}
