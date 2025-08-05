import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const CaptureAadhar = () => {
  const [capturedImage, setCapturedImage] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [uploadMethod, setUploadMethod] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraSupported, setCameraSupported] = useState(true);
  const [permissionStatus, setPermissionStatus] = useState(null);
  const [currentCamera, setCurrentCamera] = useState("environment");
  const [availableCameras, setAvailableCameras] = useState([]);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const navigate = useNavigate();

  React.useEffect(() => {
    checkCameraSupport();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const checkCameraSupport = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraSupported(false);
        return;
      }

      // Check for secure context (required for camera access)
      const isSecure =
        window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname.includes("192.168.") ||
        window.location.hostname.includes("ngrok");

      if (!isSecure) {
        setCameraSupported(false);
        console.warn("Camera requires HTTPS connection");
        return;
      }

      // permissions
      try {
        const permissionResult = await navigator.permissions.query({
          name: "camera",
        });
        setPermissionStatus(permissionResult.state);

        permissionResult.onchange = () => {
          setPermissionStatus(permissionResult.state);
        };
      } catch (permError) {
        console.log(
          "Permission API not supported, will check during camera access"
        );
      }

      // Enumerate devices to check for cameras
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(
          (device) => device.kind === "videoinput"
        );

        setAvailableCameras(videoDevices);

        if (videoDevices.length === 0) {
          setCameraSupported(false);
          return;
        }
      } catch (enumError) {
        console.log("Could not enumerate devices, but camera might still work");
      }

      setCameraSupported(true);
    } catch (error) {
      console.error("Camera support check failed:", error);
      setCameraSupported(false);
    }
  };

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert(
          "आपका ब्राउज़र कैमरा सपोर्ट नहीं करता। कृपया फाइल अपलोड का उपयोग करें।"
        );
        return;
      }

      setUploadMethod("camera");
      setIsCapturing(true);

      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      // Enhanced constraints for better mobile support
      const baseConstraints = {
        video: {
          width: {
            min: 320,
            ideal: window.innerWidth > 768 ? 1280 : 720,
            max: 1920,
          },
          height: {
            min: 240,
            ideal: window.innerWidth > 768 ? 720 : 480,
            max: 1080,
          },
          frameRate: { ideal: 30, max: 30 },
        },
        audio: false,
      };

      // Try different camera access approaches
      const cameraApproaches = [
        // Approach 1: Try back camera first (mobile)
        {
          ...baseConstraints,
          video: {
            ...baseConstraints.video,
            facingMode: { exact: "environment" },
          },
        },
        // Approach 2: Prefer back camera (more lenient)
        {
          ...baseConstraints,
          video: {
            ...baseConstraints.video,
            facingMode: "environment",
          },
        },
        // Approach 3: Try front camera
        {
          ...baseConstraints,
          video: {
            ...baseConstraints.video,
            facingMode: "user",
          },
        },
        // Approach 4: Any camera without facing mode
        {
          ...baseConstraints,
        },
        // Approach 5: Most basic constraints
        {
          video: true,
          audio: false,
        },
      ];

      let stream = null;
      let lastError = null;

      for (const constraints of cameraApproaches) {
        try {
          console.log("Trying camera with constraints:", constraints);
          stream = await navigator.mediaDevices.getUserMedia(constraints);

          if (stream && stream.getVideoTracks().length > 0) {
            console.log(
              "Camera access successful with constraints:",
              constraints
            );
            break;
          }
        } catch (error) {
          console.log("Camera approach failed:", error);
          lastError = error;
          continue;
        }
      }

      if (!stream) {
        throw lastError || new Error("No camera access method worked");
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        // Wait for video to be ready
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          try {
            await playPromise;
            console.log("Video started playing successfully");
          } catch (playError) {
            console.error("Video play failed:", playError);
            // Try to handle autoplay issues
            videoRef.current.muted = true;
            videoRef.current.playsInline = true;
            await videoRef.current.play();
          }
        }
      }
    } catch (error) {
      console.error("Camera access error:", error);
      setIsCapturing(false);
      setUploadMethod(null);

      let errorMessage = "कैमरा एक्सेस नहीं मिल सका।";

      if (
        error.name === "NotAllowedError" ||
        error.name === "PermissionDeniedError"
      ) {
        errorMessage =
          "कैमरा की अनुमति नहीं दी गई। ब्राउज़र सेटिंग्स में कैमरा एक्सेस को एनेबल करें या पेज को रिफ्रेश करके दोबारा कोशिश करें।";
      } else if (
        error.name === "NotFoundError" ||
        error.name === "DevicesNotFoundError"
      ) {
        errorMessage = "कोई कैमरा नहीं मिला। कृपया फाइल अपलोड का उपयोग करें।";
      } else if (
        error.name === "NotSupportedError" ||
        error.name === "NotReadableError"
      ) {
        errorMessage =
          "कैमरा सपोर्ट नहीं है या दूसरे एप्प में इस्तेमाल हो रहा है। कृपया HTTPS कनेक्शन का उपयोग करें या फाइल अपलोड करें।";
      } else if (error.name === "OverconstrainedError") {
        errorMessage =
          "कैमरा रिज़ॉल्यूशन की समस्या है। कृपया फाइल अपलोड का उपयोग करें।";
      }

      alert(errorMessage);
    }
  };

  const switchCamera = async () => {
    if (availableCameras.length <= 1) return;

    const newCamera = currentCamera === "environment" ? "user" : "environment";
    setCurrentCamera(newCamera);

    // Stop current stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }

    // Start with new camera
    await startCamera();
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCapturing(false);
    setUploadMethod(null);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth || video.clientWidth;
      canvas.height = video.videoHeight || video.clientHeight;

      // Draw the video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to image with high quality
      const imageDataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setCapturedImage(imageDataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("कृपया केवल इमेज फाइल अपलोड करें");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        // Increased to 10MB for mobile photos
        alert("फाइल का साइज 10MB से कम होना चाहिए");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target.result);
        setUploadMethod("upload");
      };
      reader.readAsDataURL(file);
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setUploadMethod(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!capturedImage) return;

    setIsProcessing(true);

    setTimeout(() => {
      console.log("Aadhar image submitted:", capturedImage);
      alert("आधार कार्ड सफलतापूर्वक अपलोड हो गया!");
      setIsProcessing(false);
      navigate("/success");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-4 px-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <button className="absolute left-4 top-4 p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>

          <div className="bg-white rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-lg">
            <Camera className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            आधार कार्ड कैप्चर करें
          </h1>
          <p className="text-gray-600 text-sm">
            अपने आधार कार्ड की फोटो लें या अपलोड करें
          </p>
        </div>

        {/* Camera View */}
        {isCapturing && (
          <div className="bg-white rounded-2xl shadow-xl p-4 mb-6">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-64 object-cover rounded-xl bg-gray-900"
                style={{
                  transform: currentCamera === "user" ? "scaleX(-1)" : "none",
                }}
              />

              {/* Camera overlay guide */}
              <div className="absolute inset-4 border-2 border-white border-dashed rounded-xl flex items-center justify-center">
                <div className="text-white text-center bg-black bg-opacity-50 px-3 py-2 rounded-lg">
                  <p className="text-sm">आधार कार्ड को यहाँ रखें</p>
                </div>
              </div>

              {/* Camera switch button (only show if multiple cameras available) */}
              {availableCameras.length > 1 && (
                <button
                  onClick={switchCamera}
                  className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="flex justify-center space-x-4 mt-4">
              <button
                onClick={stopCamera}
                className="px-4 py-2 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors flex items-center space-x-2"
              >
                <X className="w-4 h-4" />
                <span>रद्द करें</span>
              </button>

              <button
                onClick={capturePhoto}
                className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center space-x-2 font-semibold"
              >
                <Camera className="w-5 h-5" />
                <span>फोटो लें</span>
              </button>
            </div>
          </div>
        )}

        {/* Upload Options */}
        {!capturedImage && !isCapturing && (
          <div className="space-y-4 mb-6">
            {/* Camera Capture Option */}
            <div
              className={`bg-white rounded-2xl shadow-xl p-6 ${
                !cameraSupported ? "opacity-60" : ""
              }`}
            >
              <div className="text-center">
                <div
                  className={`rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center ${
                    cameraSupported ? "bg-green-100" : "bg-gray-100"
                  }`}
                >
                  <Camera
                    className={`w-8 h-8 ${
                      cameraSupported ? "text-green-600" : "text-gray-400"
                    }`}
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  कैमरे से फोटो लें
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {cameraSupported
                    ? "अपने आधार कार्ड की तुरंत फोटो लें"
                    : "कैमरा उपलब्ध नहीं है या HTTPS कनेक्शन की आवश्यकता है"}
                </p>
                {permissionStatus === "denied" && (
                  <p className="text-red-600 text-xs mb-2">
                    कैमरा परमिशन से मना कर दिया गया है। ब्राउज़र सेटिंग्स में
                    इसे एनेबल करें।
                  </p>
                )}
                <button
                  onClick={startCamera}
                  disabled={!cameraSupported}
                  className={`w-full py-3 px-4 rounded-xl font-semibold transition-colors ${
                    cameraSupported
                      ? "bg-green-600 text-white hover:bg-green-700 active:bg-green-800"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {cameraSupported ? "कैमरा खोलें" : "कैमरा उपलब्ध नहीं"}
                </button>
              </div>
            </div>

            {/* File Upload Option */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="text-center">
                <div className="bg-blue-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  फाइल अपलोड करें
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  अपने डिवाइस से आधार कार्ड की इमेज चुनें
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:bg-blue-800 transition-colors font-semibold"
                >
                  फाइल चुनें
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Image Preview */}
        {capturedImage && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              आधार कार्ड प्रीव्यू
            </h3>

            <div className="relative mb-4">
              <img
                src={capturedImage}
                alt="Captured Aadhar"
                className="w-full h-64 object-contain rounded-xl border-2 border-gray-200 bg-gray-50"
              />
              <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs flex items-center space-x-1">
                <Check className="w-3 h-3" />
                <span>कैप्चर हो गया</span>
              </div>
            </div>

            {/* Image Actions */}
            <div className="flex space-x-3">
              <button
                onClick={retakePhoto}
                className="flex-1 py-3 px-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-colors flex items-center justify-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>दोबारा लें</span>
              </button>

              <button
                onClick={handleSubmit}
                disabled={isProcessing}
                className={`flex-1 py-3 px-4 rounded-xl font-semibold text-white transition-colors flex items-center justify-center space-x-2 ${
                  isProcessing
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 active:from-green-800 active:to-blue-800"
                }`}
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>अपलोड हो रहा है...</span>
                  </>
                ) : (
                  <>
                    <span>आगे बढ़ें</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Guidelines */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-xl mb-4">
          <h4 className="font-semibold text-yellow-800 mb-2">
            📋 दिशा-निर्देश:
          </h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• आधार कार्ड की सभी जानकारी स्पष्ट दिखनी चाहिए</li>
            <li>• इमेज धुंधली या कटी हुई नहीं होनी चाहिए</li>
            <li>• अच्छी रोशनी में फोटो लें</li>
            <li>• फाइल साइज 10MB से कम होना चाहिए</li>
            <li>• मोबाइल में कैमरा परमिशन दें</li>
          </ul>
        </div>

        {/* Mobile Camera Troubleshooting */}
        {!cameraSupported && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-xl">
            <h4 className="font-semibold text-blue-800 mb-2">
              📱 मोबाइल कैमरा समस्या निवारण:
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• ब्राउज़र में कैमरा परमिशन दें</li>
              <li>• HTTPS कनेक्शन का उपयोग करें</li>
              <li>• अगर कैमरा नहीं खुल रहा तो पेज रिफ्रेश करें</li>
              <li>• दूसरे कैमरा एप्स बंद करें</li>
              <li>• Chrome या Safari ब्राउज़र का उपयोग करें</li>
              <li>• फाइल अपलोड विकल्प का उपयोग करें</li>
            </ul>
          </div>
        )}

        {/* Hidden Canvas for image processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};

export default CaptureAadhar;
