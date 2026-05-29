import React from "react";

interface ButtonProps {
  text?: string;
  color?: string;
  border?: number;
}

const Button = ({ ...params }: ButtonProps) => {
  return (
    <div
      style={{ backgroundColor: params.color ? params.color : "#000000" }}
      className="text-white p-4 rounded"
    >
      {params.text}
    </div>
  );
};

export default Button;
