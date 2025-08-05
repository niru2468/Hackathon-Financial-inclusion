// src/components/Navbar.js
import React from "react";
import "./Navbar.css";
import SidebarMenu from "./SideBarMenu";
import { Link } from "react-router-dom";

const Navbar = () => {
	return (
		<header className="navbar">
			<SidebarMenu />
			<div className="navbar-center">
				<span role="img" aria-label="money" className="logo-icon">
					💰
				</span>
				<Link to="/" className="navbar-center">
					<span className="logo-text">Bank-Mitra</span>
				</Link>
			</div>
		</header>
	);
};

export default Navbar;
