import React from 'react';
import { DownloadIcon, ShareIcon } from './icons';

interface ResultDisplayProps {
  originalImageUrl: string;
  generatedImageUrl: string;
  prompt: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({
  originalImageUrl,
  generatedImageUrl,
  prompt,
}) => {
  
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = generatedImageUrl;
    link.download = 'recreated-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async () => {
    try {
        const response = await fetch(generatedImageUrl);
        const blob = await response.blob();
        const file = new File([blob], 'recreated-image.png', { type: blob.type });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: 'AI Recreated Image',
                text: `Check out this image I created with the prompt: "${prompt}"`,
            });
        } else {
            alert("Your browser doesn't support sharing files.");
        }
    } catch (error) {
        console.error('Error sharing:', error);
        alert('Could not share the image.');
    }
  };

  return (
    <div className="w-full space-y-8">
        <h2 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            Your Masterpiece
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Original Image */}
            <div className="flex flex-col items-center space-y-3">
                <h3 className="text-lg font-semibold text-gray-400">Original Style Image</h3>
                <img src={originalImageUrl} alt="Original AI art" className="w-full h-auto object-cover rounded-lg shadow-lg" />
            </div>

            {/* Prompt */}
            <div className="flex flex-col items-center p-4">
                 <div className="text-center font-mono text-gray-400 bg-gray-800 p-4 rounded-md border border-gray-700">
                    <p className="text-purple-400 font-bold text-lg mb-2">Using Prompt:</p>
                    <p className="text-sm">"{prompt}"</p>
                 </div>
            </div>

            {/* Generated Image */}
            <div className="flex flex-col items-center space-y-3">
                <h3 className="text-lg font-semibold text-gray-400">Your Recreated Image</h3>
                <img src={generatedImageUrl} alt="Newly generated art" className="w-full h-auto object-cover rounded-lg shadow-lg" />
            </div>
        </div>
        <div className="flex justify-center items-center space-x-4 pt-4">
            <button onClick={handleDownload} className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition-colors">
                <DownloadIcon className="w-5 h-5" />
                <span>Download</span>
            </button>
            <button onClick={handleShare} className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors">
                <ShareIcon className="w-5 h-5" />
                <span>Share</span>
            </button>
        </div>
    </div>
  );
};

export default ResultDisplay;
