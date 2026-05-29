import React from "react";

interface ProgressTrackerProps {
  currentStep: number;
  totalSteps: number;
}

const ProgressTracker = ({ currentStep, totalSteps }: ProgressTrackerProps) => {
  return (
    <div className="flex items-center space-x-2">
      {Array.from({ length: totalSteps }, (_, i) => (
        <div
          key={i}
          className={`h-4 transition-all duration-300 min-w-4 rounded-full flex items-center justify-center bg-gray-400`}
          style={{
            backgroundColor: i === currentStep ? "#4A90E2" : "#E0E0E0",
            width: i === currentStep ? "48px" : "12px",
          }}
        ></div>
      ))}
    </div>
  );
};

export default ProgressTracker;
