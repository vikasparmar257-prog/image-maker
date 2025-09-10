
import React from 'react';
import { Link } from 'react-router-dom';
import ToolLayout from '../components/ToolLayout';

interface ComingSoonProps {
    toolName: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ toolName }) => {
  return (
    <ToolLayout title={toolName}>
      <div className="text-center py-10">
        <div className="text-6xl mb-4">🚧</div>
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Coming Soon!</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          The "{toolName}" feature is currently under construction.
        </p>
        <Link 
          to="/" 
          className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
        >
          Go Back to Home
        </Link>
      </div>
    </ToolLayout>
  );
};

export default ComingSoon;
