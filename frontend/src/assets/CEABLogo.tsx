import React from 'react';

interface CEABLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

export const CEABLogo: React.FC<CEABLogoProps> = ({ 
  width = 200, 
  height = 60, 
  className = '' 
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 60"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background azul escuro */}
      <rect width="200" height="60" fill="#1e3a8a" rx="8" />
      
      {/* Círculo branco com avião */}
      <circle cx="30" cy="30" r="20" fill="white" />
      
      {/* Avião estilizado */}
      <g transform="translate(30, 30)">
        {/* Corpo do avião */}
        <path
          d="M -8 -2 L 8 -2 L 6 2 L -6 2 Z"
          fill="#1e3a8a"
        />
        {/* Asa */}
        <path
          d="M -2 -6 L 2 -6 L 1 -2 L -1 -2 Z"
          fill="#1e3a8a"
        />
        {/* Cauda */}
        <path
          d="M -4 2 L -2 6 L 0 4 L 2 6 L 4 2 Z"
          fill="#1e3a8a"
        />
        {/* Janela */}
        <circle cx="0" cy="0" r="1.5" fill="#1e3a8a" />
      </g>
      
      {/* Texto CEAB */}
      <text
        x="70"
        y="25"
        fontFamily="Arial, sans-serif"
        fontSize="24"
        fontWeight="bold"
        fill="white"
        textAnchor="start"
      >
        CEAB
      </text>
      
      {/* Texto INTERNATIONAL ACADEMY */}
      <text
        x="70"
        y="42"
        fontFamily="Arial, sans-serif"
        fontSize="10"
        fontWeight="normal"
        fill="white"
        textAnchor="start"
      >
        INTERNATIONAL ACADEMY
      </text>
    </svg>
  );
};

export default CEABLogo; 