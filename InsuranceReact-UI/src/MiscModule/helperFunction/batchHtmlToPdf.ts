import { fireReportService } from '../services/fire-report-service';

interface QueuedPdfRequest {
  html: string;
  filename: string;
  landscape: boolean;
  resolve: (base64: string) => void;
  reject: (error: Error) => void;
}

const queue: QueuedPdfRequest[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;

async function flushQueue() {
  flushTimer = null;
  if (flushing || queue.length === 0) return;
  flushing = true;
  const batch = queue.splice(0, queue.length);
  try {
    const results = await fireReportService.htmlToPdfBatch(
      batch.map((item) => ({
        html: item.html,
        filename: item.filename,
        landscape: item.landscape,
      })),
    );
    batch.forEach((item, index) => {
      const raw = results[index];
      if (!raw) {
        item.reject(new Error('Empty PDF returned by conversion service'));
        return;
      }
      const dataUri = raw.startsWith('data:')
        ? raw
        : `data:application/pdf;base64,${raw}`;
      item.resolve(dataUri);
    });
  } catch (error: any) {
    batch.forEach((item) =>
      item.reject(new Error(error?.message || 'HTML to PDF batch failed')),
    );
  } finally {
    flushing = false;
    if (queue.length > 0) {
      scheduleFlush();
    }
  }
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushQueue();
  }, 45);
}

export function queueHtmlToPdf(
  html: string,
  options: { filename?: string; landscape?: boolean } = {},
): Promise<string> {
  return new Promise((resolve, reject) => {
    queue.push({
      html,
      filename: options.filename || 'report.html',
      landscape: !!options.landscape,
      resolve,
      reject,
    });
    scheduleFlush();
  });
}
