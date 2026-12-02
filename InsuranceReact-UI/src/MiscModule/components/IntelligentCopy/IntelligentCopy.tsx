import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ClipboardPaste,
  Mic,
  MicOff,
  X,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import "./IntelligentCopy.css";

// Update this import if your project uses a different folder structure.
import { parseEmail } from "../../services/email-extractor/core/parser.js";

export interface ExtractedField {
  key: string;
  label: string;
  value: string;
  confidence: number;
  source: string | null;
  snippet: string;
  line: number;
  alternatives?: Array<{
    value: string;
    confidence: number;
    source: string;
    snippet: string;
    line: number;
  }>;
}

export interface IntelligentCopyResult {
  fields: ExtractedField[];
  conflicts: Array<{
    key: string;
    label: string;
    value: string;
    snippet: string;
    line: number;
  }>;
  text: string;
  subjectMatter?: string;
}

interface IntelligentCopyProps {
  onApply: (data: Record<string, string>) => void;
  disabled?: boolean;
  allowedFieldKeys?: string[];
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export default function IntelligentCopy({
  onApply,
  disabled = false,
  allowedFieldKeys,
}: IntelligentCopyProps) {
  const [open, setOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<IntelligentCopyResult | null>(null);
  const [selectedFields, setSelectedFields] = useState<Record<string, boolean>>(
    {},
  );
  const [isParsing, setIsParsing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const stopVoice = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const closeDialog = () => {
    stopVoice();
    setOpen(false);
    setInputText("");
    setResult(null);
    setError("");
    setSuccess("");
    setSelectedFields({});
  };

  const openDialog = () => {
    setOpen(true);
    setError("");
    setSuccess("");
  };

  const pasteFromClipboard = async () => {
    setError("");
    setSuccess("");

    try {
      if (!navigator.clipboard?.readText) {
        setError(
          "Clipboard access is unavailable. Please paste your copied content into the text area.",
        );
        return;
      }

      const text = await navigator.clipboard.readText();

      if (!text.trim()) {
        setError("Clipboard is empty. Copy the insurance email first.");
        return;
      }

      setInputText(text);
      setResult(null);
    } catch (err) {
      console.error("Clipboard read failed:", err);
      setError(
        "Could not access clipboard. Please click inside the text area and press Ctrl + V.",
      );
    }
  };

  const startVoice = () => {
    setError("");
    setSuccess("");

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Voice recognition is not supported in this browser. Please use Microsoft Edge or Google Chrome.",
      );
      return;
    }

    stopVoice();

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }

      setInputText(transcript.trim());
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setError(
        event.error === "not-allowed"
          ? "Microphone permission denied. Please allow microphone access."
          : `Voice recognition error: ${event.error}`,
      );
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
    } catch (err) {
      console.error("Could not start voice recognition:", err);
      setIsListening(false);
      recognitionRef.current = null;
      setError("Could not start microphone. Please try again.");
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      stopVoice();
    } else {
      startVoice();
    }
  };

  const parseContent = () => {
    if (!inputText.trim()) {
      setError("Please paste or speak the insurance details first.");
      return;
    }

    setIsParsing(true);
    setError("");
    setSuccess("");
    stopVoice();

    try {
      const parsed = parseEmail(inputText) as IntelligentCopyResult;

      const populatedFields = (parsed.fields || []).filter(
        (field) =>
          typeof field.value === "string" &&
          field.value.trim() &&
          (!allowedFieldKeys || allowedFieldKeys.includes(field.key)),
      );

      if (!populatedFields.length) {
        setResult(null);
        setError(
          "No matching details were found. Please check the copied content or add the required field labels.",
        );
        return;
      }

      setResult({
        ...parsed,
        fields: populatedFields,
        conflicts: (parsed.conflicts || []).filter((conflict) =>
          allowedFieldKeys ? allowedFieldKeys.includes(conflict.key) : true,
        ),
      });

      const initialSelection: Record<string, boolean> = {};

      populatedFields.forEach((field) => {
        initialSelection[field.key] = true;
      });

      setSelectedFields(initialSelection);
    } catch (err) {
      console.error("Intelligent Copy parsing failed:", err);
      setError("Unable to extract details. Please check the pasted content.");
    } finally {
      setIsParsing(false);
    }
  };

  const toggleField = (key: string) => {
    setSelectedFields((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const applyExtractedData = () => {
    if (!result) return;

    const data: Record<string, string> = {};

    result.fields.forEach((field) => {
      if (selectedFields[field.key] && field.value.trim()) {
        data[field.key] = field.value.trim();
      }
    });

    if (!Object.keys(data).length) {
      setError("Please select at least one field to apply.");
      return;
    }

    onApply(data);
    setSuccess(
      `${Object.keys(data).length} fields sent to the inspection form.`,
    );

    setTimeout(() => {
      closeDialog();
    }, 700);
  };

  const selectedCount = Object.values(selectedFields).filter(Boolean).length;

  return (
    <>
      <button
        type="button"
        className="ic-trigger"
        onClick={openDialog}
        disabled={disabled}
      >
        <ClipboardPaste size={17} />
        <span>Intelligent Copy</span>
      </button>

      {open &&
        createPortal(
          <div
            className="ic-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDialog();
            }}
          >
            <div
              className="ic-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ic-title"
            >
              <div className="ic-header">
                <div className="ic-heading">
                  <div className="ic-heading-icon">
                    <ClipboardPaste size={21} />
                  </div>
                  <div>
                    <h2 id="ic-title">Intelligent Copy</h2>
                    <p>Extract insurance details using paste or voice</p>
                  </div>
                </div>

                <button
                  type="button"
                  className="ic-close"
                  onClick={closeDialog}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="ic-body">
                <div className="ic-actions">
                  <button
                    type="button"
                    className="ic-action-button ic-paste"
                    onClick={pasteFromClipboard}
                  >
                    <ClipboardPaste size={17} />
                    Paste from Clipboard
                  </button>

                  <button
                    type="button"
                    className={`ic-action-button ${
                      isListening ? "ic-recording" : "ic-voice"
                    }`}
                    onClick={toggleVoice}
                  >
                    {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                    {isListening ? "Stop Recording" : "Speak Details"}
                  </button>
                </div>

                {isListening && (
                  <div className="ic-recording-status">
                    <span className="ic-recording-dot" />
                    Listening... Speak clearly. Click Stop Recording when done.
                  </div>
                )}

                <label className="ic-label" htmlFor="ic-input">
                  Paste email content or enter the spoken details
                </label>

                <textarea
                  id="ic-input"
                  className="ic-textarea"
                  rows={8}
                  value={inputText}
                  onChange={(event) => {
                    setInputText(event.target.value);
                    setResult(null);
                    setError("");
                  }}
                />

                {error && (
                  <div className="ic-message ic-error">
                    <AlertCircle size={17} />
                    {error}
                  </div>
                )}

                {success && (
                  <div className="ic-message ic-success">
                    <CheckCircle2 size={17} />
                    {success}
                  </div>
                )}

                <button
                  type="button"
                  className="ic-parse-button"
                  onClick={parseContent}
                  disabled={isParsing || !inputText.trim()}
                >
                  {isParsing ? (
                    <>
                      <Loader2 size={17} className="ic-spin" />
                      Extracting details...
                    </>
                  ) : (
                    <>
                      <FileText size={17} />
                      Extract Details
                    </>
                  )}
                </button>

                {result && (
                  <div className="ic-preview">
                    <div className="ic-preview-heading">
                      <div>
                        <h3>Extracted Details</h3>
                        <p>
                          Review the values before applying them to the form.
                        </p>
                      </div>
                      <span className="ic-count">
                        {result.fields.filter((f) => f.value.trim()).length}{" "}
                        found
                      </span>
                    </div>

                    <div className="ic-select-all">
                      <span>Select fields to apply</span>
                      <button
                        type="button"
                        onClick={() => {
                          const all: Record<string, boolean> = {};
                          result.fields.forEach((field) => {
                            if (field.value.trim()) all[field.key] = true;
                          });
                          setSelectedFields(all);
                        }}
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedFields({})}
                      >
                        Clear
                      </button>
                    </div>

                    <div className="ic-fields">
                      {result.fields
                        .filter((field) => field.value.trim())
                        .map((field) => (
                          <label className="ic-field-row" key={field.key}>
                            <input
                              type="checkbox"
                              checked={!!selectedFields[field.key]}
                              onChange={() => toggleField(field.key)}
                            />

                            <span className="ic-field-label">
                              {field.label}
                            </span>

                            <span className="ic-field-value">
                              {field.value}
                              {field.alternatives?.length ? (
                                <small>
                                  {field.alternatives.length} alternative
                                  {field.alternatives.length > 1
                                    ? "s"
                                    : ""}{" "}
                                  found
                                </small>
                              ) : null}
                            </span>

                            <span
                              className={`ic-confidence ${
                                field.confidence >= 0.7 ? "ic-high" : "ic-low"
                              }`}
                              title="Parser confidence, not a guarantee of correctness"
                            >
                              {Math.round(field.confidence * 100)}%
                            </span>
                          </label>
                        ))}
                    </div>

                    {result.conflicts?.length > 0 && (
                      <div className="ic-conflicts">
                        <AlertCircle size={16} />
                        {result.conflicts.length} alternative value(s) were
                        detected. Review the original content before applying.
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="ic-footer">
                <button
                  type="button"
                  className="ic-cancel-button"
                  onClick={closeDialog}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="ic-apply-button"
                  disabled={!result || selectedCount === 0}
                  onClick={applyExtractedData}
                >
                  <CheckCircle2 size={17} />
                  Apply{" "}
                  {selectedCount > 0 ? `${selectedCount} Fields` : "Details"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
