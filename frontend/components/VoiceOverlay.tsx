"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceOverlayProps {
  heraldBriefing: string;
  onVoiceCommand: (text: string) => void;
  onRequestBriefing: () => void;
}

export default function VoiceOverlay({
  heraldBriefing,
  onVoiceCommand,
  onRequestBriefing,
}: VoiceOverlayProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animRef = useRef<number>(0);
  const recognitionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize Web Speech API recognition
  const startListening = useCallback(async () => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        console.warn("Speech recognition not supported");
        // Fallback: trigger herald directly
        onRequestBriefing();
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          finalTranscript += event.results[i][0].transcript;
        }
        setTranscript(finalTranscript);

        if (event.results[0].isFinal) {
          setShowTranscript(true);
          onVoiceCommand(finalTranscript);
          stopListening();
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        stopWaveform();
      };

      recognition.onerror = () => {
        setIsListening(false);
        stopWaveform();
        // Fallback on error
        onRequestBriefing();
      };

      recognitionRef.current = recognition;

      // Start audio context for waveform
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      recognition.start();
      setIsListening(true);
      setTranscript("");
      setShowTranscript(false);
      startWaveform();
    } catch (err) {
      console.error("Voice error:", err);
      onRequestBriefing();
    }
  }, [onVoiceCommand, onRequestBriefing]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsListening(false);
    stopWaveform();
  }, []);

  // Waveform visualization
  const startWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!analyserRef.current) return;
      analyser.getByteTimeDomainData(dataArray);

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.lineWidth = 2;
      ctx.strokeStyle = "#EC4899";
      ctx.shadowColor = "#EC4899";
      ctx.shadowBlur = 4;
      ctx.beginPath();

      const sliceWidth = w / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }

      ctx.lineTo(w, h / 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
  }, []);

  const stopWaveform = useCallback(() => {
    cancelAnimationFrame(animRef.current);
  }, []);

  // Speak the herald briefing
  useEffect(() => {
    if (heraldBriefing && showTranscript) {
      speakText(heraldBriefing);
    }
  }, [heraldBriefing]);

  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to get a good English voice
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      (v) => v.lang.startsWith("en") && v.name.includes("Google")
    ) || voices.find((v) => v.lang.startsWith("en"));
    if (englishVoice) utterance.voice = englishVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="voice-overlay">
      {/* Waveform + Transcript panel */}
      <AnimatePresence>
        {(isListening || showTranscript) && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="glass-card p-4 mb-3 w-72"
            style={{ borderTop: "2px solid var(--herald)" }}
          >
            {/* Waveform */}
            {isListening && (
              <div className="mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "var(--herald)" }}
                  />
                  <span className="text-xs font-medium" style={{ color: "var(--herald)" }}>
                    Listening...
                  </span>
                </div>
                <canvas
                  ref={canvasRef}
                  width={260}
                  height={40}
                  className="w-full rounded"
                  style={{ background: "var(--bg-primary)" }}
                />
              </div>
            )}

            {/* Transcript */}
            {transcript && (
              <div className="mb-2">
                <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                  You said:
                </p>
                <p className="text-sm" style={{ color: "var(--text-primary)" }}>
                  &ldquo;{transcript}&rdquo;
                </p>
              </div>
            )}

            {/* Herald response */}
            {heraldBriefing && showTranscript && (
              <div className="mt-2 pt-2" style={{ borderTop: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs">📢</span>
                  <span className="text-[10px] font-semibold" style={{ color: "var(--herald)" }}>
                    Herald Briefing
                  </span>
                  {isSpeaking && (
                    <motion.span
                      animate={{ opacity: [1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                      className="text-[10px]"
                      style={{ color: "var(--herald)" }}
                    >
                      🔊 Speaking...
                    </motion.span>
                  )}
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {heraldBriefing}
                </p>
              </div>
            )}

            {/* Close */}
            {showTranscript && !isListening && (
              <button
                onClick={() => {
                  setShowTranscript(false);
                  setTranscript("");
                  window.speechSynthesis?.cancel();
                }}
                className="text-[10px] mt-2 opacity-60 hover:opacity-100 transition"
                style={{ color: "var(--text-muted)" }}
              >
                ✕ Close
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mic button */}
      <motion.button
        className={`voice-button ${isListening ? "listening" : ""}`}
        onClick={isListening ? stopListening : startListening}
        whileTap={{ scale: 0.9 }}
        title="Voice command — say 'What's burning?' or 'Status update'"
      >
        {isListening ? (
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <rect x="6" y="6" width="12" height="12" rx="2" fill="white" />
          </svg>
        ) : (
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        )}
      </motion.button>
    </div>
  );
}
