
import React from 'react';
import Header from './Header';

interface ToolLayoutProps {
  title: string;
  children: React.ReactNode;
}

const ToolLayout: React.FC<ToolLayoutProps> = ({ title, children }) => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Header title={title} showBackButton={true} />
      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default ToolLayout;
