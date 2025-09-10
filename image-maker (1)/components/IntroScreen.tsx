import React, { useEffect } from 'react';

interface IntroScreenProps {
  onFinish: () => void;
}

const IntroScreen: React.FC<IntroScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 5000); // Increased duration to 5s to match animation

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div 
      className="fixed inset-0 bg-gray-900 z-50 flex items-center justify-center intro-screen"
      aria-live="polite"
      role="status"
    >
      <div className="text-center text-white">
        <div className="text-8xl mb-6 zoom-in">
            📷
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold fade-in delay-500">
          Welcome to
        </h1>
        <h2 className="text-5xl sm:text-7xl font-extrabold text-teal-400 mt-4 fade-in-up delay-1000">
          Image Maker
        </h2>
      </div>
    </div>
  );
};

export default IntroScreen;
