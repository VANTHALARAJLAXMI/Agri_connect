import React, { useEffect, useRef, useState } from "react";
import { getSessionUser, requestJson } from "../services/api";
import "./AgriChatbot.css";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const createWelcomeMessage = (te) => ({
  role: "model",
  text: te
    ? "నమస్కారం! మీ వ్యవసాయ సందేహాలను తెలుగులో అడగండి."
    : "Hello! Ask me your farming questions in English or Telugu."
});

function AgriChatbot({ mode = "floating", language = "en" }) {
  const te = language === "te";
  const [isOpen, setIsOpen] = useState(mode === "page");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState(() => [createWelcomeMessage(te)]);
  const [isListening, setIsListening] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [retrySeconds, setRetrySeconds] = useState(0);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const previewUrlsRef = useRef(new Set());
  const SpeechRecognition =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);
  const supportsSpeechOutput =
    typeof window !== "undefined" &&
    Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);

  useEffect(() => () => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL?.(url));
    previewUrlsRef.current.clear();
  }, []);

  useEffect(() => {
    if (retrySeconds <= 0) return undefined;
    const timer = setTimeout(() => {
      setRetrySeconds((remaining) => Math.max(remaining - 1, 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [retrySeconds]);

  const releaseUnusedPreview = (preview) => {
    if (preview && !messages.some((item) => item.imagePreview === preview)) {
      URL.revokeObjectURL?.(preview);
      previewUrlsRef.current.delete(preview);
    }
  };

  const clearSelectedImage = () => {
    releaseUnusedPreview(imagePreview);
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError(te
        ? "JPG, PNG లేదా WebP ఆకు ఫోటోను ఎంచుకోండి."
        : "Choose a JPEG, PNG, or WebP leaf photo.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError(te
        ? "ఫోటో పరిమాణం 5 MB లేదా అంతకంటే తక్కువగా ఉండాలి."
        : "The photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    releaseUnusedPreview(imagePreview);
    const preview = URL.createObjectURL(file);
    previewUrlsRef.current.add(preview);
    setImageFile(file);
    setImagePreview(preview);
    setError("");
  };

  const clearChatHistory = () => {
    if (loading) return;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL?.(url));
    previewUrlsRef.current.clear();
    setMessages([createWelcomeMessage(te)]);
    setMessage("");
    setImageFile(null);
    setImagePreview("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const speakText = (text) => {
    if (!supportsSpeechOutput) {
      setError(te
        ? "ఈ బ్రౌజర్‌లో వాయిస్ సమాధానాలు అందుబాటులో లేవు."
        : "Voice replies are not available in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0C00-\u0C7F]/.test(text) || te ? "te-IN" : "en-IN";
    utterance.onerror = (event) => {
      if (!["canceled", "interrupted"].includes(event.error)) {
        setError(te
          ? "వాయిస్ సమాధానాన్ని ప్లే చేయలేకపోయాం."
          : "The voice reply could not be played.");
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    if (!SpeechRecognition) {
      setError(te
        ? "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. దయచేసి ప్రశ్నను టైప్ చేయండి."
        : "Voice input is not supported in this browser. You can type your question instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = te ? "te-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setIsListening(true);
      setError("");
    };
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();
      if (transcript) {
        setMessage((previous) => previous ? `${previous} ${transcript}` : transcript);
      } else {
        setError(te ? "మాటలు గుర్తించబడలేదు. మళ్లీ ప్రయత్నించండి." : "No speech was detected. Please try again.");
      }
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted") return;
      setIsListening(false);
      setError(event.error === "not-allowed"
        ? (te
          ? "వాయిస్ ఇన్‌పుట్ కోసం మైక్రోఫోన్ అనుమతిని ఇవ్వండి."
          : "Allow microphone access to use voice input.")
        : (te
          ? "వాయిస్ ఇన్‌పుట్ విఫలమైంది. మైక్రోఫోన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి."
          : "Voice input failed. Check your microphone and try again."));
    };
    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    setError("");
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setError(te
        ? "మైక్రోఫోన్‌ను ప్రారంభించలేకపోయాం. మళ్లీ ప్రయత్నించండి."
        : "Could not start the microphone. Please try again.");
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();

    const typedMessage = message.trim();
    if ((!typedMessage && !imageFile) || loading || retrySeconds > 0) return;

    const userMessage = typedMessage || (te
      ? "ఈ ఆకు ఫోటోలో కనిపిస్తున్న లక్షణాలను వివరించి, సురక్షితమైన తదుపరి చర్యలను సూచించండి."
      : "Please inspect this leaf photo and suggest possible causes and safe next steps.");
    const selectedImage = imageFile;
    const selectedPreview = imagePreview;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: userMessage,
        imagePreview: selectedPreview || undefined
      }
    ]);
    setMessage("");
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    setLoading(true);
    setError("");

    try {
      const history = messages
        .slice(1)
        .map((item) => ({ role: item.role, text: item.text }));
      const body = new FormData();
      body.append("message", userMessage);
      body.append("userId", getSessionUser()?.id || "");
      body.append("history", JSON.stringify(history));
      if (selectedImage) body.append("image", selectedImage);

      const data = await requestJson("/api/chat/message", {
        method: "POST",
        body
      });

      if (!data.success) {
        throw new Error(data.message || "AI response failed.");
      }
      if (!data.reply) {
        throw new Error("AI returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "model", text: data.reply }
      ]);
      if (voiceReplies) speakText(data.reply);
    } catch (requestError) {
      console.error("AgriConnect Chatbot Error:", requestError);
      setError(requestError.message);
      if (
        Number.isFinite(requestError.retryAfterSeconds) &&
        requestError.retryAfterSeconds > 0
      ) {
        setRetrySeconds(Math.min(Math.ceil(requestError.retryAfterSeconds), 3600));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`agri-chatbot ${mode === "page" ? "page-mode" : ""}`}>
      {mode === "floating" && (
        <button
          className="agri-chat-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={te
            ? (isOpen ? "వ్యవసాయ సహాయకుడిని మూసివేయండి" : "వ్యవసాయ సహాయకుడిని తెరవండి")
            : (isOpen ? "Close AgriConnect chatbot" : "Open AgriConnect chatbot")}
          title={te
            ? (isOpen ? "మూసివేయి" : "తెరవండి")
            : (isOpen ? "Close chatbot" : "Open chatbot")}
          aria-expanded={isOpen}
        >
          {isOpen ? "✕" : "💬"}
        </button>
      )}

      {isOpen && (
        <div className="agri-chat-window">
          <div className="agri-chat-header">
            <div>
              <h3>🌱 AgriConnect AI</h3>
              <p>{te ? "మీ వ్యవసాయ సహాయకుడు" : "Farming Assistant"}</p>
            </div>
            <div className="agri-chat-header-actions">
              <button
                className="agri-chat-clear"
                type="button"
                onClick={clearChatHistory}
                disabled={loading}
                aria-label={te ? "చాట్ చరిత్రను తొలగించండి" : "Clear chat history"}
              >
                {te ? "చాట్ క్లియర్" : "Clear chat"}
              </button>
              {mode === "floating" && (
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={te ? "చాట్ మూసివేయి" : "Close chat"}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="agri-chat-messages" role="log" aria-live="polite">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${
                  item.role === "user" ? "user-message" : "bot-message"
                }`}
              >
                {item.role !== "user" && (
                  <button
                    className="chat-speak-button"
                    type="button"
                    onClick={() => speakText(item.text)}
                    disabled={!supportsSpeechOutput}
                    aria-label={te ? "సమాధానాన్ని వాయిస్‌లో వినండి" : "Listen to this answer"}
                    title={te ? "సమాధానాన్ని వాయిస్‌లో వినండి" : "Listen to this answer"}
                  >
                    🔊
                  </button>
                )}
                {item.imagePreview && (
                  <img
                    className="chat-message-image"
                    src={item.imagePreview}
                    alt={te ? "విశ్లేషణకు పంపిన ఆకు ఫోటో" : "Leaf photo sent for analysis"}
                  />
                )}
                {item.text}
              </div>
            ))}

            {loading && (
              <div className="chat-message bot-message">
                {te ? "సమాధానం తయారు అవుతోంది..." : "Thinking..."}
              </div>
            )}

            {error && <p className="chat-error" role="alert">{error}</p>}
          </div>

          <form className="agri-chat-input" onSubmit={sendMessage}>
            {imagePreview && imageFile && (
              <div className="chat-selected-image">
                <img src={imagePreview} alt="" />
                <span title={imageFile.name}>{imageFile.name}</span>
                <button
                  type="button"
                  onClick={clearSelectedImage}
                  disabled={loading}
                  aria-label={te ? "ఫోటోను తొలగించండి" : "Remove photo"}
                >
                  ✕
                </button>
              </div>
            )}
            <div className="agri-chat-controls">
              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={te ? "తెలుగు లేదా ఇంగ్లీష్‌లో అడగండి..." : "Ask in Telugu or English..."}
                aria-label={te ? "మీ ప్రశ్న" : "Your question"}
                disabled={loading}
              />
              <button
                className={`chat-voice-input ${isListening ? "is-listening" : ""}`}
                type="button"
                onClick={handleVoiceInput}
                disabled={loading || (!SpeechRecognition && !isListening)}
                aria-label={isListening
                  ? (te ? "వాయిస్ ఇన్‌పుట్ ఆపండి" : "Stop voice input")
                  : (te ? "వాయిస్‌తో ప్రశ్న అడగండి" : "Ask by voice")}
                title={!SpeechRecognition
                  ? (te ? "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు" : "Voice input is not supported in this browser")
                  : (isListening ? (te ? "రికార్డింగ్ ఆపండి" : "Stop recording") : (te ? "వాయిస్‌తో అడగండి" : "Ask by voice"))}
              >
                {isListening ? "⏹" : "🎙️"}
              </button>
              <button
                className={`chat-voice-replies ${voiceReplies ? "is-enabled" : ""}`}
                type="button"
                onClick={() => setVoiceReplies((enabled) => !enabled)}
                disabled={!supportsSpeechOutput}
                aria-label={voiceReplies
                  ? (te ? "వాయిస్ సమాధానాలను ఆపండి" : "Turn voice replies off")
                  : (te ? "వాయిస్ సమాధానాలను ఆన్ చేయండి" : "Turn voice replies on")}
                aria-pressed={voiceReplies}
                title={supportsSpeechOutput
                  ? (te ? "వాయిస్ సమాధానాలను ఆన్ లేదా ఆఫ్ చేయండి" : "Toggle spoken AI replies")
                  : (te ? "ఈ బ్రౌజర్‌లో వాయిస్ సమాధానాలు అందుబాటులో లేవు" : "Voice replies are not supported in this browser")}
              >
                🔊
              </button>
              <input
                ref={fileInputRef}
                className="chat-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={loading}
                aria-label={te ? "ఆకు ఫోటోను అప్‌లోడ్ చేయండి" : "Upload leaf photo"}
              />
              <button
                className="chat-attach-button"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                aria-label={te ? "ఆకు ఫోటోను జోడించండి" : "Attach leaf photo"}
                title={te ? "ఆకు ఫోటోను జోడించండి" : "Attach leaf photo"}
              >
                📷
              </button>
              <button
                type="submit"
                disabled={loading || retrySeconds > 0 || (!message.trim() && !imageFile)}
              >
                {loading
                  ? (te ? "పంపుతోంది..." : "Sending...")
                  : retrySeconds > 0
                    ? (te ? `${retrySeconds} సెకన్లలో మళ్లీ ప్రయత్నించండి` : `Retry in ${retrySeconds}s`)
                  : (te ? "పంపండి" : "Send")}
              </button>
            </div>
            {(!SpeechRecognition || !supportsSpeechOutput) && (
              <p className="chat-voice-hint" role="status">
                {[
                  !SpeechRecognition && (te
                    ? "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు."
                    : "Voice input is not supported in this browser."),
                  !supportsSpeechOutput && (te
                    ? "ఈ బ్రౌజర్‌లో వాయిస్ సమాధానాలు అందుబాటులో లేవు."
                    : "Voice replies are not supported in this browser.")
                ].filter(Boolean).join(" ")}
              </p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}

export default AgriChatbot;
