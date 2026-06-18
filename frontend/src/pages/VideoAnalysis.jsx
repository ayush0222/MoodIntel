import { useRef, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import "../styles/Page.css";
import "../styles/VideoAnalysis.css";
import * as faceapi from "face-api.js";
import { useEffect } from "react";

const user = JSON.parse(localStorage.getItem("user"));
const VideoAnalysis = () => {
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [liveExpression, setLiveExpression] = useState("Waiting...");
const [expressionScore, setExpressionScore] = useState(0);

useEffect(() => {
  const loadModels = async () => {
    await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
    await faceapi.nets.faceExpressionNet.loadFromUri("/models");
  };

  loadModels();
}, []);

  const videoRef = useRef(null);
  const previewRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const chunksRef = useRef([]);

  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [caption, setCaption] = useState("");
  const [result, setResult] = useState(null);
  const [cameraMessage, setCameraMessage] = useState("");

  const handleUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setCaption("");
      setResult(null);
      setCameraMessage("Video uploaded successfully.");
    }
  };

  const startCaption = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setCameraMessage("Live caption supports Chrome browser only.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      let text = "";

      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }

      setCaption(text);
    };

    recognition.onerror = () => {
      setCameraMessage("Voice is not clear or microphone permission is blocked.");
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: "video/webm",
        });

        setVideoFile(blob);
        setVideoUrl(URL.createObjectURL(blob));

        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setIsPaused(false);
      setCameraMessage("Camera is recording. Speak naturally.");
      startCaption();
      startLiveExpressionDetection();
    } catch (error) {
      setCameraMessage("Camera or microphone permission denied.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setIsRecording(false);
    setIsPaused(false);
    setCameraMessage("Recording stopped. You can preview and analyze now.");
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      setCameraMessage("Recording paused.");
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      setCameraMessage("Recording resumed.");
    }
  };
  

  const analyzeVideo = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!videoFile) {
        alert("Please upload or record a video first.");
        return;
      }

      const formData = new FormData();

      formData.append(
        "video",
        videoFile,
        videoFile.name || "recorded_video.webm"
      );

      formData.append("transcript", caption);

      const res = await API.post("/analyze-video", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setResult(res.data);
    } catch (error) {
      console.log("VIDEO ERROR =", error.response?.data);

      alert(error.response?.data?.message || "Video analysis failed");
    }
  };
  const startLiveExpressionDetection = () => {
  const interval = setInterval(async () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) {
      return;
    }

    const detection = await faceapi
      .detectSingleFace(
        videoRef.current,
        new faceapi.TinyFaceDetectorOptions()
      )
      .withFaceExpressions();

    if (detection && detection.expressions) {
      const expressions = detection.expressions;

      const sorted = Object.entries(expressions).sort(
        (a, b) => b[1] - a[1]
      );

      const topExpression = sorted[0][0];
      const score = Math.round(sorted[0][1] * 100);

      setLiveExpression(topExpression);
      setExpressionScore(score);
    } else {
      setLiveExpression("No face detected");
      setExpressionScore(0);
    }
  }, 1000);

  return interval;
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
          <span className="page-badge">🎥 Face + Voice AI</span>

          <h1>Video & Face Emotion Analysis</h1>

          <p>
            Upload or record a video. The system analyzes face expression, eye
            status, spoken words, voice clarity and emotional risk.
          </p>
        </div>

        <div className="video-ai-layout">
          <div className="page-card video-control-card">
            <div className="video-prompt-card">
  <h2>🎥 Video Analysis Guide</h2>

  <p>
    For accurate bipolar disorder pattern detection, sit in proper lighting,
    keep your face clearly visible and speak naturally for 30-60 seconds.
    Talk about your mood, sleep, stress, energy level and recent emotional
    changes.
  </p>

  <div className="video-prompt-box">
    <h3>Suggested Video Script</h3>

    <p>
      Hello, my name is {user?.name || "User"}. Today I am feeling calm and focused.
      My sleep last night was around seven hours and I woke up feeling
      refreshed. My energy level is moderate and I am able to complete my
      daily tasks. During the last few days my mood has mostly remained
      stable, although sometimes I feel stressed because of studies and
      project work. I try to manage stress through rest, music and talking
      with friends. Overall, I feel emotionally balanced and motivated.
    </p>
  </div>

  <div className="video-prompt-box">
    <h3>Questions You Can Answer</h3>

    <ul>
      <li>How are you feeling today?</li>
      <li>How many hours did you sleep recently?</li>
      <li>Has your mood changed in the last two weeks?</li>
      <li>Do you feel sad, stressed, excited or restless?</li>
      <li>How is your energy level compared to normal?</li>
      <li>Have you noticed mood swings recently?</li>
    </ul>
  </div>

  <div className="video-prompt-box">
    <h3>Recording Tips</h3>

    <ul>
      <li>Keep your full face visible.</li>
      <li>Look directly at the camera.</li>
      <li>Use good lighting.</li>
      <li>Avoid background noise.</li>
      <li>Speak clearly and naturally.</li>
      <li>Record for at least 30 seconds.</li>
    </ul>
  </div>
</div>
            <div className="upload-box">
              <h3>Upload Video</h3>

              <input type="file" accept="video/*" onChange={handleUpload} />

              <p>Supported: mp4, webm, mov and browser recorded video.</p>
            </div>

            <div className="camera-box">
              <h3>Live Camera Recording</h3>

              <video
                ref={videoRef}
                autoPlay
                muted
                className="video-screen"
              />

              <div className="live-expression-card">
  <h3>🎭 Live Face Expression</h3>

  <p>
    Current Expression: <b>{liveExpression}</b>
  </p>

  <p>
    Confidence: <b>{expressionScore}%</b>
  </p>
</div>

              <div className="action-row">
                {!isRecording && (
                  <button onClick={startRecording} className="primary-action">
                    🎥 Start
                  </button>
                )}

                {isRecording && (
                  <button onClick={stopRecording} className="danger-action">
                    ⏹ Stop
                  </button>
                )}

                {isRecording && !isPaused && (
                  <button onClick={pauseRecording} className="secondary-action">
                    ⏸ Pause
                  </button>
                )}

                {isRecording && isPaused && (
                  <button onClick={resumeRecording} className="primary-action">
                    ▶ Resume
                  </button>
                )}
              </div>

              {cameraMessage && (
                <p className="camera-message">{cameraMessage}</p>
              )}
            </div>

            {videoUrl && (
              <div className="preview-box">
                <h3>Preview Video</h3>

                <video
                  ref={previewRef}
                  src={videoUrl}
                  controls
                  className="video-screen"
                />
              </div>
            )}

            <div className="caption-section">
              <h3>Live Speech Caption</h3>

              <div className="caption-box">
                {caption || "Spoken words will appear here..."}
              </div>
            </div>

            <div className="action-row">
              <button onClick={analyzeVideo} className="primary-action">
                Analyze Video
              </button>

              <button
                onClick={() => navigate("/dashboard")}
                className="secondary-action"
              >
                Back to Dashboard
              </button>
            </div>
          </div>

          <div className="page-card video-result-card">
            <h2>Analysis Result</h2>

            {!result ? (
              <p className="panel-subtitle">
                Result will appear here after video analysis.
              </p>
            ) : (
              <>
                <div className="result-grid video-result-grid">
                  <div>
                    <span>Face Emotion</span>
                    <h3>{result.face_emotion}</h3>
                  </div>

                  <div>
                    <span>Voice Mood</span>
                    <h3>{result.voice_mood}</h3>
                  </div>

                  <div>
                    <span>Risk Level</span>
                    <h3>{result.risk_level}</h3>
                  </div>
                </div>

                <div className="status-list">
                  <p>
                    <b>Face Status:</b> {result.face_status}
                  </p>

                  <p>
                    <b>Eye Status:</b> {result.eye_status}
                  </p>

                  <p>
                    <b>Voice Status:</b> {result.voice_status}
                  </p>

                  <p>
                    <b>Transcript:</b> {result.transcript || "N/A"}
                  </p>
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
                  This is an AI-based early awareness feature, not a medical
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

export default VideoAnalysis;