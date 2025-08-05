import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";
import FloatingChatbot from "./FloatingChatbot";

function App() {
	const [language, setLanguage] = useState("hi-IN"); // Set default to Hindi
	const [loading, setLoading] = useState(false);
	const [toast, setToast] = useState("");
	const [tipIndex, setTipIndex] = useState(0);
	const [showTip, setShowTip] = useState(false);
	const [animateTip, setAnimateTip] = useState(true);
	const navigate = useNavigate();

	const hindiTips = [
		"अपनी आय का कम से कम 20% बचाएं।",
		"क्रेडिट कार्ड का उपयोग सोच-समझकर करें।",
		"आपातकालीन फंड बनाना आवश्यक है।",
		"हर महीने खर्चों का बजट बनाएं।",
		"लघु बचत योजनाओं में निवेश शुरू करें।",
		"अपनी बीमा आवश्यकताओं का समय पर मूल्यांकन करें।",
		"ब्याज दरों की तुलना कर के लोन लें।"
	];
	useEffect(() => {
		const initialTimer = setTimeout(() => {
			setShowTip(true);
		}, 2000);
		return () => clearTimeout(initialTimer);
	}, []);

	useEffect(() => {
		if (!showTip) return;
		const interval = setInterval(() => {
			setAnimateTip(false); // fade-out

			setTimeout(() => {
				setTipIndex((prev) => (prev + 1) % hindiTips.length);
				setAnimateTip(true); // fade-in
			}, 2000); // 2s delay for fade-out
		}, 10000);
		return () => clearInterval(interval);
	}, [showTip]);

	// const speak = (text) => {
	// 	const utterance = new SpeechSynthesisUtterance(text);
	// 	utterance.lang = language;
	// 	window.speechSynthesis.speak(utterance);
	// };

	// const askAI = async (msg) => {
	// 	if (!msg.trim()) return;
	// 	setLoading(true);
	// 	try {
	// 		const res = await fetch("http://localhost:5000/ask-ai", {
	// 			method: "POST",
	// 			headers: { "Content-Type": "application/json" },
	// 			body: JSON.stringify({ message: msg, lang: language })
	// 		});
	// 		const data = await res.json();
	// 		return data.reply || "कोई उत्तर नहीं मिला।";
	// 	} catch (err) {
	// 		return "❌ त्रुटि: सर्वर से जवाब नहीं मिला।";
	// 	}
	// 	// setLoading(false);
	// };

	return (
		<div className="main-container">
			<div className="content-wrapper">
				<div className="chatbot-card improved">
					<div className="chatbot-header">
						<span className="chatbot-icon">🤖</span>
						<h2> Bank-Mitra Finance Chatbot</h2>
					</div>
					<p className="chatbot-intro">
						स्वागत है <strong>Bank-Mitra</strong> में! हमारा चैटबॉट आपकी
						बैंकिंग, बीमा और वित्तीय योजनाओं से जुड़ी जिज्ञासाओं का समाधान
						करेगा।
					</p>
					<div className="chatbot-features">
						<div className="feature">
							✅ <span>योजनाओं के बारे में जानें</span>
						</div>
						<div className="feature">
							✅ <span>पात्रता की जांच करें</span>
						</div>
						<div className="feature">
							✅ <span>अपने प्रश्न हिंदी में पूछें</span>
						</div>
					</div>
					<p className="demo-note">
						⚠️ डेमो डेटा: यह डमी सामग्री है जो आपके चैटबॉट के स्थान को प्रदर्शित
						करती है।
					</p>

					{/* <div className="app-container">
						<FloatingChatbot />
					</div> */}

					{toast && <div className="toast">{toast}</div>}
				</div>
				<div className="app-container">
					<FloatingChatbot />
				</div>
				{showTip && (
					<div
						className={`financial-tip-card ${
							animateTip ? "fade-in" : "fade-out"
						}`}
					>
						💡 <strong>Financial Tip</strong>
						<p>{hindiTips[tipIndex]}</p>
					</div>
				)}
			</div>

			<div className="chatbot-bottom">
				<button
					className="chatbot-launch-btn"
					onClick={() => navigate("/mymoneybiochatbot")}
				>
					Click here for pre-KYC
				</button>
			</div>
		</div>
	);
}

export default App;
