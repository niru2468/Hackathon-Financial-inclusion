import React, { useState, useEffect, useRef } from "react";
import "./FloatingChatbot.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaperPlane, faMicrophone } from "@fortawesome/free-solid-svg-icons";

const FinanceChatbot = () => {
	const [language, setLanguage] = useState(null);
	const [question, setQuestion] = useState("");
	const [messages, setMessages] = useState([]);
	const [loading, setLoading] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	const chatEndRef = useRef(null);

	useEffect(() => {
		if (chatEndRef.current) {
			chatEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages]);

	const speak = (text) => {
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = language || "en-US";
		window.speechSynthesis.speak(utterance);
	};

	// const handleVoiceInput = () => {
	// 	const recognition = new (window.SpeechRecognition ||
	// 		window.webkitSpeechRecognition)();
	// 	recognition.lang = language || "en-US";
	// 	recognition.start();
	// 	recognition.onresult = (event) => {
	// 		const spokenText = event.results[0][0].transcript;
	// 		setQuestion(spokenText);
	// 		sendMessage(spokenText);
	// 	};
	// };
	const handleVoiceInput = () => {
		const recognition = new (window.SpeechRecognition ||
			window.webkitSpeechRecognition)();
		recognition.lang = language || "en-US";
		recognition.start();
		recognition.onresult = (event) => {
			const spokenText = event.results[0][0].transcript;
			setQuestion(spokenText);
			handleAsk(spokenText);
		};
		recognition.onerror = (e) => {
			setMessages((prev) => [
				...prev,
				{ sender: "bot", text: "❌ Voice recognition error: " + e.error }
			]);
		};
	};

	// const sendMessage = async (msg) => {
	// 	if (!msg.trim()) return;
	// 	setLoading(true);
	// 	setMessages((prev) => [...prev, { sender: "user", text: msg }]);
	// 	setQuestion("");

	// 	try {
	// 		const res = await fetch("http://localhost:5000/ask-ai", {
	// 			method: "POST",
	// 			headers: { "Content-Type": "application/json" },
	// 			body: JSON.stringify({ message: msg, lang: language })
	// 		});
	// 		const data = await res.json();

	// 		if (data.reply) {
	// 			setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
	// 			speak(data.reply);
	// 		}
	// 	} catch (err) {
	// 		setMessages((prev) => [
	// 			...prev,
	// 			{ sender: "bot", text: "❌ API Error. Try again." }
	// 		]);
	// 	}
	// 	setLoading(false);
	// };
	const handleAsk = async (msgInput) => {
		const msg = typeof msgInput === "string" ? msgInput : question;

		if (!msg || typeof msg !== "string" || !msg.trim()) return;

		setLoading(true);
		setMessages((prev) => [...prev, { sender: "user", text: msg }]);

		try {
			const res = await fetch("http://localhost:5000/ask-ai", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ message: msg, lang: language })
			});
			const data = await res.json();

			if (data.reply) {
				setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
				speak(data.reply);
			}
		} catch (err) {
			setMessages((prev) => [
				...prev,
				{ sender: "bot", text: "❌ API Error. Try again." }
			]);
		}

		setQuestion("");
		setLoading(false);
	};

	const resetToLanguageMenu = () => {
		setLanguage(null);
		setMessages([]);
	};

	const toggleChat = () => setIsOpen(!isOpen);

	return (
		<div className="chatbot-container">
			{isOpen && (
				<div className="chatbot-window">
					{!language ? (
						<div className="language-select">
							<h4>Select Language</h4>
							<button onClick={() => setLanguage("en-US")}>🇺🇸 English</button>
							<button onClick={() => setLanguage("hi-IN")}>🇮🇳 हिंदी</button>
						</div>
					) : (
						<>
							<button className="back-btn" onClick={resetToLanguageMenu}>
								⬅ Back
							</button>
							<div className="chat-history">
								{messages.map((msg, idx) => (
									<div
										key={idx}
										className={`message ${
											msg.sender === "user" ? "user" : "bot"
										}`}
									>
										{msg.text}
									</div>
								))}
								<div ref={chatEndRef} />
							</div>

							<div className="chat-input">
								<input
									value={question}
									onChange={(e) => setQuestion(e.target.value)}
									placeholder={
										language === "hi-IN" ? "कुछ पूछें..." : "Ask something..."
									}
								/>
								<div className="chat-buttons">
									<button className="ask-btn" onClick={handleAsk}>
										<FontAwesomeIcon icon={faPaperPlane} />
									</button>
									<button className="voice-btn" onClick={handleVoiceInput}>
										<FontAwesomeIcon icon={faMicrophone} />
									</button>
								</div>
							</div>
							{loading && <p className="typing">🤖 Thinking...</p>}
						</>
					)}
				</div>
			)}

			<button className="chatbot-toggle" onClick={toggleChat}>
				{isOpen ? "✖" : "💬"}
			</button>
		</div>
	);
};

export default FinanceChatbot;
