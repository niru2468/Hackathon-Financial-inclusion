import React, { useState } from "react";
import "./VoicePlanner.css"; // Link to custom CSS
import { FaMicrophone, FaPaperPlane } from "react-icons/fa";

const VoicePlanner = () => {
	const [inputText, setInputText] = useState("");
	const [output, setOutput] = useState("");
	const [listening, setListening] = useState(false);

	const handleSpeech = () => {
		const recognition = new window.webkitSpeechRecognition();
		recognition.lang = "en-US";
		recognition.interimResults = false;

		recognition.onstart = () => setListening(true);
		recognition.onend = () => setListening(false);

		recognition.onresult = (event) => {
			const transcript = event.results[0][0].transcript;
			setInputText(transcript);
		};

		recognition.start();
	};

	const getPlan = async () => {
		setOutput("Analyzing...");
		try {
			const res = await fetch("http://localhost:5000/api/financial-plan", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ input: inputText })
			});

			const data = await res.json();
			setOutput(data.response || "Sorry, could not generate a plan.");
		} catch (error) {
			setOutput("Error: " + error.message);
		}
	};

	return (
		<div className="planner-container">
			<div className="planner-box">
				<h2 className="planner-title">🎙️ Personalized Financial Planner</h2>

				<textarea
					className="planner-textarea"
					placeholder="Describe your financial goals or situation..."
					value={inputText}
					onChange={(e) => setInputText(e.target.value)}
				/>

				<div className="planner-buttons">
					<button
						onClick={handleSpeech}
						className={`planner-btn mic-btn ${listening ? "listening" : ""}`}
					>
						<FaMicrophone /> {listening ? "Listening..." : "Speak"}
					</button>

					<button onClick={getPlan} className="planner-btn send-btn">
						<FaPaperPlane /> Submit
					</button>
				</div>

				{output && (
					<div className="planner-response">
						<strong>Your Plan:</strong>
						<p>{output}</p>
					</div>
				)}
			</div>
		</div>
	);
};

export default VoicePlanner;
