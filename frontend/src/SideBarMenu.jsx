import React, { useState } from "react";
import "./SidebarMenu.css";
import { Link } from "react-router-dom";
import {
	FaBars,
	FaTimes,
	FaHome,
	FaMoneyCheckAlt,
	FaRobot,
	FaBook
	// FaInfoCircle
} from "react-icons/fa";

const SidebarMenu = () => {
	const [open, setOpen] = useState(false);
	const toggleSidebar = () => setOpen(!open);

	return (
		<>
			<div className="sidebar-toggle" onClick={toggleSidebar}>
				{open ? <FaTimes /> : <FaBars />}
			</div>

			<div className={`sidebar ${open ? "open" : ""}`}>
				<h2 className="sidebar-title">📊 Bank-Mitra</h2>
				<nav>
					<Link to="/" onClick={toggleSidebar}>
						<FaHome /> Home
					</Link>
					<Link to="/loanschemes" onClick={toggleSidebar}>
						<FaMoneyCheckAlt /> Loan & Schemes
					</Link>
					<Link to="/planner" onClick={toggleSidebar}>
						<FaRobot /> Financial Planning
					</Link>
					<Link to="/scheme-explainer" onClick={toggleSidebar}>
						<FaBook /> Scheme Explainer
					</Link>
					{/* <Link to="/financial-tip" onClick={toggleSidebar}>
						<FaInfoCircle /> Financial Tip
					</Link> */}
				</nav>
			</div>
		</>
	);
};

export default SidebarMenu;
