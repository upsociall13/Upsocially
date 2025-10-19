import React, { useState } from 'react';
import { CopyIcon, CheckIcon } from './icons';

interface PromptDisplayProps {
  prompt: string;
}

const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompt }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-800/50 p-6 rounded-lg shadow-lg relative">
        <h3 className="text-lg font-semibold text-purple-400 mb-2">Extracted Prompt</h3>
        <textarea
            readOnly
            value={prompt}
            className="w-full h-32 p-3 bg-gray-900 border border-gray-700 rounded-md text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
            aria-label="Extracted Prompt"
        />
        <button
            onClick={handleCopy}
            className="absolute top-4 right-4 p-2 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
            title={copied ? 'Copied!' : 'Copy Prompt'}
        >
            {copied ? (
                <CheckIcon className="w-5 h-5 text-green-400" />
            ) : (
                <CopyIcon className="w-5 h-5 text-gray-300" />
            )}
        </button>
    </div>
  );
};

export default PromptDisplay;
