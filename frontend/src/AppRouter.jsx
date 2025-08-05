import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import SummaryPage from "./SummaryPage"; // Create this page

ReactDOM.createRoot(document.getElementById("root")).render(
	<BrowserRouter>
		<Routes>
			<Route path="/" element={<App />} />
			<Route path="/summary" element={<SummaryPage />} />
		</Routes>
	</BrowserRouter>
);
