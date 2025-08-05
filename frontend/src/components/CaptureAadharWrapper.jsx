// src/components/CaptureAadharWrapper.jsx
import React from "react";
import Draggable from "react-draggable";
import CaptureAadhar from "./CaptureAadhar"; // ensure this path is correct

const CaptureAadharWrapper = ({ onCapture, onClose }) => {
  return (
    <Draggable axis="y" bounds="parent" handle=".drag-handle">
      <div
        style={{
          zIndex: 1000,
          position: "absolute",
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "90%",
          maxWidth: "500px",
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        }}
      >
        <div
          className="drag-handle"
          style={{
            padding: "12px",
            background: "#f1f1f1",
            borderTopLeftRadius: "12px",
            borderTopRightRadius: "12px",
            cursor: "grab",
            textAlign: "center",
            fontWeight: "bold",
            color: "#555",
          }}
        >
          ऊपर नीचे खींचें (Drag me)
        </div>

        <CaptureAadhar onCapture={onCapture} onClose={onClose} />
      </div>
    </Draggable>
  );
};

export default CaptureAadharWrapper;
