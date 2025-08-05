import React, { useState } from "react";
import axios from "axios";

const LoanForm = () => {
	const [formData, setFormData] = useState({
		name: "",
		age: "",
		location: "Rural",
		occupation: "",
		income: "",
		loanAmount: "",
		loanPurpose: ""
	});
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState("");

	const handleChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	const handleSubmit = async () => {
		setLoading(true);
		try {
			const res = await axios.post(
				"http://localhost:5000/api/check-eligibility",
				formData
			);
			setResult(res.data.reply);
		} catch (err) {
			setResult("⚠️ Could not determine eligibility. Try again.");
		}
		setLoading(false);
	};

	return (
		<div className="container py-5">
			<div className="card shadow-sm mx-auto" style={{ maxWidth: "600px" }}>
				<div className="card-body">
					<h4 className="mb-4 text-center">
						<i className="fas fa-money-check-alt text-primary me-2"></i>
						Micro Loan Eligibility Checker
					</h4>

					{/* Form Inputs */}
					<form>
						{[
							{ label: "Full Name", name: "name", icon: "fa-user" },
							{
								label: "Age",
								name: "age",
								icon: "fa-calendar",
								type: "number"
							},
							{ label: "Occupation", name: "occupation", icon: "fa-briefcase" },
							{
								label: "Annual Income (₹)",
								name: "income",
								icon: "fa-indian-rupee-sign",
								type: "number"
							},
							{
								label: "Loan Amount (₹)",
								name: "loanAmount",
								icon: "fa-sack-dollar",
								type: "number"
							},
							{
								label: "Loan Purpose",
								name: "loanPurpose",
								icon: "fa-file-signature"
							}
						].map(({ label, name, icon, type = "text" }) => (
							<div className="mb-3 input-group" key={name}>
								<span className="input-group-text">
									<i className={`fas ${icon}`}></i>
								</span>
								<input
									type={type}
									name={name}
									placeholder={label}
									value={formData[name]}
									onChange={handleChange}
									className="form-control"
									required
								/>
							</div>
						))}

						{/* Location */}
						<div className="mb-3 input-group">
							<span className="input-group-text">
								<i className="fas fa-map-marker-alt"></i>
							</span>
							<select
								name="location"
								className="form-select"
								value={formData.location}
								onChange={handleChange}
							>
								<option value="Rural">Rural</option>
								<option value="Urban">Urban</option>
							</select>
						</div>

						{/* Submit Button */}
						<button
							type="button"
							className="btn btn-primary w-100"
							onClick={handleSubmit}
							disabled={loading}
						>
							{loading ? (
								<>
									<span className="spinner-border spinner-border-sm me-2" />
									Checking...
								</>
							) : (
								<>
									<i className="fas fa-magnifying-glass-dollar me-2"></i>
									Check Eligibility
								</>
							)}
						</button>
					</form>

					{/* Result */}
					{result && (
						<div
							className="alert alert-info mt-4"
							style={{ whiteSpace: "pre-wrap" }}
						>
							{result}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default LoanForm;
