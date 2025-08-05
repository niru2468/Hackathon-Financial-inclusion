//MyMoneyBioChatbot.js
import React, { useState, useEffect } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import axios from "axios";
//import CameraCapture from "../CameraCapture";
import CaptureAadhar from "./CaptureAadhar";

const MyMoneyBioChatbot = () => {

  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);



  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState(""); // steps: ask-name, ask-mobile, ask-aadhaar, confirm, done
  const [userData, setUserData] = useState({ name: "", mobile: "", aadhaar: "" });
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [aadhaarPhotoPrompted, setAadhaarPhotoPrompted] = useState(false);
  const [aadharField, setAadharField] = useState("");

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // 🔊 Speak text in Hindi
  const speakText = (text) => {
    if (typeof window !== "undefined") {
      const synth = window.speechSynthesis;

      const speak = () => {
        const voices = synth.getVoices();
        const hindiVoice = voices.find(
          (voice) => voice.lang === "hi-IN" || voice.name.toLowerCase().includes("hindi")
        );

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "hi-IN";
        utterance.voice = hindiVoice || voices[0];
        synth.speak(utterance);
      };

      if (synth.getVoices().length === 0) {
        // Wait for voices to be loaded
        window.speechSynthesis.onvoiceschanged = () => {
          speak();
        };
      } else {
        speak();
      }
    }
  };


  useEffect(() => {
    if (!listening && transcript) {
      handleSend(transcript);
      resetTranscript();
    }
  }, [listening]);

  useEffect(() => {
    const welcomeMessage = "नमस्ते! मैं आपका बैंक मित्र हूं। मैं आपकी क्या मदद कर सकता हूं?";
    const timer = setTimeout(() => {
      setMessages([{ text: welcomeMessage, isUser: false }]);
      speakText(welcomeMessage);
      setStep("greeted");
    }, 3000); // 3 second delay

    return () => clearTimeout(timer); // cleanup
  }, []);




  const handleSend = (messageText) => {
    if (!messageText.trim()) return;
    const userMessage = { text: messageText.trim(), isUser: true };
    setMessages((prev) => [...prev, userMessage]);
    processMessage(messageText.trim());
    setInput("");
  };


  const processMessage = (text) => {
    text = text.toLowerCase();

    if (step === "ask-name") {
      const cleanName = text.replace(/[^\w\s\u0900-\u097F]/g, "").trim();
      setUserData((prev) => ({ ...prev, name: cleanName }));

      const botMsg = "कृपया नीचे दिए गए टेक्स्ट बॉक्स में अपना 10-अंकों का मोबाइल नंबर टाइप करें। हम टाइप किया गया नंबर ही स्वीकार करते हैं क्योंकि इससे सही जानकारी सुनिश्चित होती है।";
      setMessages((prev) => [...prev, { text: botMsg, isUser: false }]);
      speakText(botMsg);
      setStep("ask-mobile");
    }
    else if (step === "ask-mobile") {
      const cleanedMobile = text.replace(/[^\d]/g, "");
      if (cleanedMobile.length === 10) {
        setUserData((prev) => ({ ...prev, mobile: cleanedMobile }));
        const botMsg = "कृपया नीचे दिए गए टेक्स्ट बॉक्स में अपना 12-अंकों का आधार नंबर टाइप करें। हम टाइप किया गया नंबर ही स्वीकार करते हैं क्योंकि इससे सही जानकारी सुनिश्चित होती है।";
        setMessages((prev) => [...prev, { text: botMsg, isUser: false }]);
        speakText(botMsg);
        setStep("ask-aadhaar");
      } else {
        const errorMsg = "कृपया 10 अंकों का सही मोबाइल नंबर बताएं।";
        setMessages((prev) => [...prev, { text: errorMsg, isUser: false }]);
        speakText(errorMsg);
      }

    } else if (step === "ask-aadhaar") {
      const matched = text.match(/\b\d{12}\b/);


      if (matched) {
        // setUserData((prev) => ({ ...prev, aadhaar: cleanedAadhaar }));
        setAadharField(matched[0]);
        // setUserData((prev) => ({ ...prev,  aadhaar: cleanedAadhaar }));
        // console.log("cleanedAadhaar "+userData.aadhaar);
        console.log("Aadhaar field " + aadharField);

        showConfirmation();
        setStep("confirm");
      } else {
        const botMsg = "कृपया 12 अंकों का सही आधार नंबर बताएं।";
        setMessages((prev) => [...prev, { text: botMsg, isUser: false }]);
        speakText(botMsg);
      }

    } else if (step === "confirm" && (text.includes("हाँ") || text.includes("ठीक"))) {
      const msg = "धन्यवाद! अगली प्रक्रिया शुरू की जा रही है।";

      setMessages((prev) => [...prev, { text: msg, isUser: false }]);
      speakText(msg);

      // 👉 ADD this instruction message here
      const instruction = "अब हम आपके आधार कार्ड की फोटो लेने वाले हैं। जब आप तैयार हों, कृपया कैमरा बटन पर क्लिक करें।";
      if (!aadhaarPhotoPrompted) {
        setMessages((prev) => [...prev, { text: instruction, isUser: false }]);
        speakText(instruction);
        setCameraEnabled(true);
        setAadhaarPhotoPrompted(true); // ✅ set the flag to avoid repeat
      }
      setTimeout(() => {
        setMessages((prev) => [...prev, { text: instruction, isUser: false }]);
        // speakText(instruction);
      }, 1500); // small delay for natural flow

      // Optionally: set next step like 'aadhaar-photo'
      setStep("aadhaar-photo");


    } else if (text.includes("खाता खोलना") || text.includes("खाता खोलना है") || text.includes("कृपया खाता खोले") || text.includes("मैं खाता खोलना चाहता हूँ")) {
      const botMsg = "कृपया अपना नाम बताएं।";
      setMessages((prev) => [...prev, { text: botMsg, isUser: false }]);
      speakText(botMsg);
      setStep("ask-name");

    } else {
      const msg = "क्षमा करें, मैं समझ नहीं पाया।";
      setMessages((prev) => [...prev, { text: msg, isUser: false }]);
      speakText(msg);
    }
  };

  const showConfirmation = () => {
    console.log(userData.aadhaar + "reached here");

    const msg = `आपका नाम: ${userData.name}, मोबाइल: ${userData.mobile}, आधार: 123456789012 । क्या आप अनुमति देते हैं? कृपया कहें 'हाँ' या 'ठीक है'।`;

    setMessages((prev) => [...prev, { text: msg, isUser: false }]);
    speakText(msg);
    setAwaitingConfirmation(true);



  };

  const sendToBackend = async (data) => {
    try {
      await axios.post("https://your-backend.com/api/saveUser", data);
    } catch (error) {
      console.error("Error sending to backend:", error);
    }
  };

  const startListening = () => SpeechRecognition.startListening({ language: "hi-IN" });

  if (!browserSupportsSpeechRecognition) {
    return <div>Speech Recognition is not supported in this browser.</div>;
  }

  return (
    <div style={styles.container}>
      {/* <div style={styles.header}>बैंक-मित्र Voice Assistant</div> */}

      <div style={styles.chatBox}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              ...styles.message,
              alignSelf: msg.isUser ? "flex-end" : "flex-start",
              backgroundColor: msg.isUser ? "#e0f7fa" : "#fce4ec",
            }}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {awaitingConfirmation
      /*&& (
        <div style={styles.confirmButtons}>
          <button onClick={() => processMessage("हाँ")}>हाँ</button>
          <button onClick={() => processMessage("नहीं")}>नहीं</button>
        </div>
      )*/}

      <div style={styles.inputSection}>
        <input
          style={styles.input}
          placeholder="Type here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
        />
        <button style={styles.sendButton} onClick={() => handleSend(input)}>Send</button>
        <button style={styles.micButton} onClick={startListening}>🎤</button>
        <button
          onClick={() => {
            if (cameraEnabled) {
              setShowCamera(true);
            }
          }}
          className={`flex items-center justify-center transition-all duration-200
    rounded-lg shadow-md p-3 ml-2
${cameraEnabled ? "bg-green-400 hover:bg-green-500 cursor-pointer" : "bg-gray-300 cursor-not-allowed"}`}
          disabled={!cameraEnabled}
          title={
            cameraEnabled
              ? "Click to capture Aadhaar"
              : "Wait for bot instruction"
          }
        >
          <span role="img" aria-label="camera" className="text-white text-lg">
            📷
          </span>
        </button>


      </div>


      {showCamera && (
        <CaptureAadhar
          onCapture={(imageData) => {
            console.log("Captured Image:", imageData);
            setShowCamera(false);

            const botMsg = "धन्यवाद! अब एक बैंक मित्र आपको कॉल करेगा और आवश्यक जानकारी देगा। इसके बाद वह आपके पास आकर आपकी KYC प्रक्रिया पूरी करेगा और बैंक खाता खोलेगा। साथ ही, वह आपको बैंक किट प्रदान करेगा और उसकी पूरी जानकारी भी देगा।";

            setMessages((prev) => [...prev, { text: botMsg, isUser: false }]);
            speakText(botMsg);

            // Optionally send image to backend here
          }}
          onClose={() => setShowCamera(false)}
        />
      )}

    </div>
  );
};

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    backgroundColor: "#1976d2",
    color: "white",
    padding: "16px",
    fontSize: "20px",
    textAlign: "center",
    fontWeight: "bold",
  },
  chatBox: {
    flex: 1,
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    backgroundColor: "#f9f9f9",
  },
  message: {
    padding: "10px 14px",
    borderRadius: "16px",
    marginBottom: "10px",
    maxWidth: "70%",
  },
  confirmButtons: {
    display: "flex",
    justifyContent: "center",
    gap: "10px",
    marginBottom: "10px",
  },
  inputSection: {
    display: "flex",
    padding: "12px",
    borderTop: "1px solid #ccc",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    padding: "10px",
    fontSize: "16px",
    border: "1px solid #ccc",
    borderRadius: "8px",
  },
  sendButton: {
    marginLeft: "8px",
    padding: "10px 16px",
    backgroundColor: "#4caf50",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  micButton: {
    marginLeft: "8px",
    padding: "10px 16px",
    backgroundColor: "#ff9800",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  camButton: {
    marginLeft: "8px",
    padding: "10px 16px",
    backgroundColor: "#3f51b5",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },

};

export default MyMoneyBioChatbot;
