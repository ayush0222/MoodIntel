import { useRef, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import "../styles/Page.css";
import "../styles/VoiceAnalysis.css";

const user = JSON.parse(localStorage.getItem("user"));
const VoiceAnalysis = () => {
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [caption, setCaption] = useState("");
  const [result, setResult] = useState(null);
  const [isRecording, setIsRecording] = useState(false);

  const recognitionRef = useRef(null);

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Live voice caption is supported only in Chrome browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      let finalText = "";

      for (let i = 0; i < event.results.length; i++) {
        finalText += event.results[i][0].transcript;
      }

      setCaption(finalText);
    };

    recognition.onerror = (event) => {
      console.log("Speech recognition error:", event.error);
      alert("Voice recognition error. Please allow microphone permission.");
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    setCaption("");
    setResult(null);
    setIsRecording(true);

    recognition.start();
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setIsRecording(false);
  };

  const analyzeVoice = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!caption.trim()) {
        alert("Please speak something first.");
        return;
      }

      const res = await API.post(
        "/analyze-live-speech",
        {
          transcript: caption,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResult(res.data);
    } catch (error) {
      console.log("LIVE SPEECH ERROR =", error.response?.data);

      alert(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          "Voice analysis failed"
      );
    }
  };

  return (
    <div>
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div className="page-wrapper">
        <div className="page-hero">
          <span className="page-badge">🎤 Live Voice AI</span>

          <h1>Live Voice Mood Analysis</h1>

          <p>
            Speak naturally. The system captures your live speech, converts it
            into text, and analyzes mood, risk level, symptoms and care
            suggestions.
          </p>
        </div>

        <div className="voice-layout">
          <div className="page-card voice-main-card">
            <div className="prompt-card">
  <h2>🎤 Voice Analysis Guide</h2>

  <p>
    For accurate mood and bipolar pattern detection, speak naturally for
    30-60 seconds. Try to describe your mood, sleep, energy level, stress,
    daily routine and emotional changes.
  </p>

  <div className="prompt-box">
    <h3>Suggested Script</h3>

    <p>
      Hello, my name is {user?.name || "User"}. Today I am feeling calm and focused.
      My sleep last night was around seven hours and I woke up feeling
      refreshed. My energy level is moderate and I am able to complete my
      daily tasks comfortably. During the last few days my mood has mostly
      remained stable, although sometimes I feel stressed because of studies
      and project work. I try to manage stress through rest, music and
      talking with friends. Overall, I feel emotionally balanced and
      motivated.
    </p>
  </div>

  <div className="prompt-box">
    <h3>Questions You Can Answer</h3>

    <ul>
      <li>How are you feeling today?</li>
      <li>How many hours did you sleep?</li>
      <li>Has your mood changed recently?</li>
      <li>Do you feel sad, excited, stressed or restless?</li>
      <li>How is your energy level compared to normal?</li>
      <li>Have you noticed mood swings recently?</li>
    </ul>
  </div>
</div>

            <div className="voice-status-card">
              <div className={isRecording ? "pulse-dot active" : "pulse-dot"}></div>

              <div>
                <h3>{isRecording ? "Listening..." : "Ready to listen"}</h3>
                <p>
                  {isRecording
                    ? "Speak clearly and naturally."
                    : "Click start and begin speaking."}
                </p>
              </div>
            </div>

            <div className="action-row">
              {!isRecording ? (
                <button onClick={startRecording} className="primary-action">
                  🎙 Start Speaking
                </button>
              ) : (
                <button onClick={stopRecording} className="danger-action">
                  ⏹ Stop Speaking
                </button>
              )}

              <button onClick={analyzeVoice} className="primary-action">
                Analyze Voice Mood
              </button>

              <button
                onClick={() => navigate("/dashboard")}
                className="secondary-action"
              >
                Back to Dashboard
              </button>
            </div>

            <div className="voice-section-card">
              <h3>Live Caption</h3>

              <div className="caption-box">
                {caption || "Your spoken words will appear here..."}
              </div>
            </div>
          </div>

          <div className="page-card voice-result-card">
            <h2>Voice Analysis Result</h2>

            {!result ? (
              <p className="panel-subtitle">
                Result will appear here after voice analysis.
              </p>
            ) : (
              <>
                <div className="result-grid">
                  <div>
                    <span>Detected Mood</span>
                    <h3>{result.detected_mood}</h3>
                  </div>

                  <div>
                    <span>Risk Level</span>
                    <h3>{result.risk_level}</h3>
                  </div>

                  <div>
                    <span>Sentiment Score</span>
                    <h3>{result.polarity}</h3>
                  </div>
                </div>

                <div className="transcript-box">
                  <h3>Transcript</h3>
                  <p>{result.transcript}</p>
                </div>

                <h3>Possible Symptoms</h3>
                <ul>
                  {result.symptoms?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>

                <h3>Suggested Care / Treatment</h3>
                <ul>
                  {result.treatment?.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>

                <p className="medical-note">
                  This is an AI-based early awareness result, not a medical
                  diagnosis.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAnalysis;