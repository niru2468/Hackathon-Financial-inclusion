import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Phone,
  Users,
  ArrowRight,
  Sparkles,
  Heart,
} from "lucide-react";

const SuccessPage = () => {
  const [countdown, setCountdown] = useState(15);
  const [showConfetti, setShowConfetti] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Countdown timer
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Redirect to chatbot page
          navigate("/");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Hide confetti after animation
    const confettiTimer = setTimeout(() => {
      setShowConfetti(false);
    }, 3000);

    return () => {
      clearInterval(timer);
      clearTimeout(confettiTimer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse delay-1000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse delay-2000"></div>
      </div>

      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-3 h-3 bg-gradient-to-r ${
                i % 4 === 0
                  ? "from-yellow-400 to-orange-400"
                  : i % 4 === 1
                  ? "from-green-400 to-blue-400"
                  : i % 4 === 2
                  ? "from-purple-400 to-pink-400"
                  : "from-red-400 to-yellow-400"
              } rounded-full animate-bounce`}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-center min-h-screen py-8 px-4">
        <div className="max-w-md w-full">
          {/* Success Icon with Animation */}
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-2xl animate-bounce">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>

              {/* Sparkle effects around success icon */}
              <div className="absolute -top-2 -right-2 text-yellow-400 animate-ping">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="absolute -bottom-2 -left-2 text-pink-400 animate-ping delay-500">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-800 mb-3 animate-fade-in opacity-0 animate-pulse">
              बधाई हो! 🎉
            </h1>
            <div className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              <h2 className="text-xl font-semibold mb-4 animate-fade-in opacity-0 animate-pulse delay-300">
                सफलतापूर्वक पूर्ण हुआ
              </h2>
            </div>
          </div>

          {/* Success Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-6 border border-white/20 transform transition-all duration-1000 hover:scale-105">
            {/* Success Message */}
            <div className="text-center mb-6">
              <div className="bg-green-100 rounded-2xl p-4 mb-4">
                <p className="text-green-800 font-semibold text-lg mb-2">
                  ✅ आपका विवरण सफलतापूर्वक सेव हो गया है
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-green-700">
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4" />
                    <span>व्यक्तिगत जानकारी</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="w-4 h-4" />
                    <span>आधार कार्ड</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bank Agent Info */}
            <div className="bg-blue-50 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-center mb-3">
                <div className="bg-blue-500 rounded-full p-3 mr-3">
                  <Phone className="w-6 h-6 text-white animate-bounce" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-800 text-lg">
                    बैंक एजेंट जल्दी कॉल करेंगे
                  </h3>
                  <p className="text-blue-600 text-sm">
                    आगे की प्रक्रिया के लिए
                  </p>
                </div>
              </div>
            </div>

            {/* Congratulations Message */}
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6 text-center">
              <div className="flex justify-center mb-3">
                <Heart className="w-8 h-8 text-red-500 animate-pulse" />
              </div>
              <p className="text-purple-800 font-bold text-lg leading-relaxed">
                "बधाई हो! आपने वित्तीय समावेशन की दिशा में अपना पहला कदम उठाया
                है"
              </p>
              <div className="flex justify-center mt-3">
                <Users className="w-6 h-6 text-purple-600 mr-2" />
                <span className="text-purple-600 text-sm font-medium">
                  लाखों लोगों के साथ जुड़ें
                </span>
              </div>
            </div>
          </div>

          {/* Redirect Counter */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 text-center border border-white/30">
            <div className="flex items-center justify-center mb-3">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-12 h-12 flex items-center justify-center mr-3 animate-spin">
                <span className="text-white font-bold text-xl">
                  {countdown}
                </span>
              </div>
              <div className="text-left">
                <p className="text-gray-800 font-semibold">
                  चैटबॉट पर जा रहे हैं...
                </p>
                <p className="text-gray-600 text-sm">
                  {countdown} सेकंड में स्वचालित रीडायरेक्ट
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${((7 - countdown) / 7) * 100}%` }}
              />
            </div>

            <div className="flex items-center justify-center text-blue-600 font-medium">
              <span className="mr-2">अगले चरण के लिए तैयार हो जाइए</span>
              <ArrowRight className="w-5 h-5 animate-bounce" />
            </div>
          </div>

          {/* Footer Message */}
          <div className="text-center mt-6">
            <p className="text-gray-600 text-sm animate-pulse">
              🏦 आपका वित्तीय भविष्य उज्ज्वल है
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;
