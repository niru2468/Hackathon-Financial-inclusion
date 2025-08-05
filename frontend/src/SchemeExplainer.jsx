import React, { useState } from "react";
import "./SchemeExplainer.css";
import { FaRobot, FaMicrophone, FaVolumeUp } from "react-icons/fa";
import { BsQuestionCircle } from "react-icons/bs";

function SchemeExplainer() {
	const [question, setQuestion] = useState("");
	const [answer, setAnswer] = useState("");
	const [loading, setLoading] = useState(false);
	const [listening, setListening] = useState(false);

	const defaultLang = "hi-IN"; // ✅ Hindi is default

	const handleAsk = async () => {
		if (!question.trim()) return;
		setLoading(true);
		setAnswer("");

		try {
			const response = await fetch(
				"http://localhost:5000/api/scheme-explainer",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ question, lang: defaultLang })
				}
			);

			const data = await response.json();
			if (data.answer) {
				setAnswer(data.answer);
				speakOutLoud(data.answer);
			} else {
				setAnswer("माफ़ कीजिए, कुछ गलत हो गया।");
			}
		} catch (error) {
			setAnswer("सर्वर में त्रुटि हुई। कृपया पुनः प्रयास करें।");
		}

		setLoading(false);
	};

	const speakOutLoud = (text) => {
		const synth = window.speechSynthesis;
		const utterance = new SpeechSynthesisUtterance(text);
		utterance.lang = defaultLang; // ✅ Speak in Hindi
		synth.speak(utterance);
	};

	const handleVoiceInput = () => {
		const recognition = new (window.SpeechRecognition ||
			window.webkitSpeechRecognition)();
		recognition.lang = defaultLang; // ✅ Listen in Hindi
		recognition.onstart = () => setListening(true);
		recognition.onend = () => setListening(false);
		recognition.onerror = () => setListening(false);

		recognition.onresult = (event) => {
			const transcript = event.results[0][0].transcript;
			setQuestion(transcript);
		};

		recognition.start();
	};

	return (
		<div className="explainer-container">
			<div className="explainer-box">
				<h2>
					<FaRobot className="robot-icon" /> बैंकिंग और योजना व्याख्याता
				</h2>

				<div className="input-wrapper">
					<BsQuestionCircle className="input-icon" />
					<input
						type="text"
						placeholder="जन धन योजना, मुद्रा लोन, UPI आदि के बारे में पूछें..."
						value={question}
						onChange={(e) => setQuestion(e.target.value)}
					/>
					<button
						className={`mic-button ${listening ? "listening" : ""}`}
						onClick={handleVoiceInput}
						title="बोलें"
					>
						<FaMicrophone />
					</button>
				</div>

				<button className="ask-button" onClick={handleAsk}>
					जानिए
				</button>

				{loading && <div className="loader">🔄 सोच रहा हूँ...</div>}

				{answer && (
					<div className="answer-box">
						<p>{answer}</p>
						<button
							className="speak-button"
							onClick={() => speakOutLoud(answer)}
						>
							<FaVolumeUp /> फिर से सुनें
						</button>
					</div>
				)}
			</div>
		</div>
	);
}

export default SchemeExplainer;
