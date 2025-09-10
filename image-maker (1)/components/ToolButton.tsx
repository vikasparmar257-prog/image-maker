
import React from 'react';
import { Link } from 'react-router-dom';
import type { Tool } from '../types';

interface ToolButtonProps {
  tool: Tool;
}

const ToolButton: React.FC<ToolButtonProps> = ({ tool }) => {
  return (
    <Link 
      to={tool.path} 
      className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 px-4 rounded-lg shadow-lg flex items-center space-x-4 transition-transform transform hover:scale-105"
    >
      <span className="text-3xl">{tool.icon}</span>
      <span className="text-left flex-1">{tool.name}</span>
    </Link>
  );
};

export default ToolButton;
