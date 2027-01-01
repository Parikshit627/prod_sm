export {};

declare global {
  interface SpeechRecognitionResultItem {
    transcript: string;
  }
  interface SpeechRecognitionResultLike {
    isFinal: boolean;
    0: SpeechRecognitionResultItem;
  }
  interface SpeechRecognitionEventLike extends Event {
    resultIndex: number;
    results: ArrayLike<SpeechRecognitionResultLike>;
  }
  interface SpeechRecognitionErrorEventLike extends Event {
    error: string;
  }
  interface SpeechRecognitionLike extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    start: () => void;
    stop: () => void;
    onresult: ((this: SpeechRecognitionLike, ev: SpeechRecognitionEventLike) => void) | null;
    onerror: ((this: SpeechRecognitionLike, ev: SpeechRecognitionErrorEventLike) => void) | null;
    onend: ((this: SpeechRecognitionLike, ev: Event) => void) | null;
  }
  interface Window {
    SpeechRecognition?: { new (): SpeechRecognitionLike };
    webkitSpeechRecognition?: { new (): SpeechRecognitionLike };
  }
}

