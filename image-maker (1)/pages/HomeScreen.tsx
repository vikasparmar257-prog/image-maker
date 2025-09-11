
import React from 'react';
import Header from '../components/Header';
import ToolButton from '../components/ToolButton';
import { toolList } from '../constants';

const HomeScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <Header title="Image Maker" />
      <main className="max-w-4xl mx-auto p-4">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4 border-b-2 border-teal-500 pb-2">Image Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {toolList.imageTools.map((tool) => (
              <ToolButton key={tool.path} tool={tool} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-4 border-b-2 border-teal-500 pb-2">PDF Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {toolList.pdfTools.map((tool) => (
              <ToolButton key={tool.path} tool={tool} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomeScreen;
