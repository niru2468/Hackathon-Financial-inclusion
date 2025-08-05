import React, { useState } from "react";
import "./FinancialTip.css";

const FinancialTip = () => {
	const [tip, setTip] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const fetchTip = async () => {
		setLoading(true);
		setError("");
		try {
			const res = await fetch("http://localhost:5000/api/financial-tip");
			const data = await res.json();
			if (data.tip) setTip(data.tip);
			else setError("No tip received.");
		} catch (err) {
			setError("Failed to fetch tip. Please try again.");
		}
		setLoading(false);
	};

	return (
		<div className="tip-container">
			<h2>
				<i className="fas fa-lightbulb text-warning me-2"></i>
				Daily Financial Literacy Tip
			</h2>

			<button onClick={fetchTip} className="btn btn-primary mt-3">
				{loading ? (
					<span className="spinner-border spinner-border-sm me-2" />
				) : (
					<i className="fas fa-sync-alt me-2"></i>
				)}
				Get Tip
			</button>

			{error && <div className="alert alert-danger mt-3">{error}</div>}

			{tip && (
				<div
					className="alert alert-success mt-4"
					style={{ fontSize: "1.1rem" }}
				>
					<i className="fas fa-check-circle me-2 text-success"></i>
					{tip}
				</div>
			)}
		</div>
	);
};

export default FinancialTip;
