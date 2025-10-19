import React, { useState, useCallback } from 'react';
import type { ImageFile } from './types';
import { extractPromptFromImage, recreateImageWithPrompt } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import Spinner from './components/Spinner';
import PromptDisplay from './components/PromptDisplay';
import ResultDisplay from './components/ResultDisplay';
import { WandIcon } from './components/icons';

const App: React.FC = () => {
  const [styleImage, setStyleImage] = useState<ImageFile | null>(null);
  const [userImage, setUserImage] = useState<ImageFile | null>(null);
  const [extractedPrompt, setExtractedPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string>('');
  
  const [isLoadingPrompt, setIsLoadingPrompt] = useState<boolean>(false);
  const [isLoadingNewImage, setIsLoadingNewImage] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleStyleImageUpload = useCallback(async (imageFile: ImageFile) => {
    setStyleImage(imageFile);
    setExtractedPrompt('');
    setUserImage(null);
    setGeneratedImage('');
    setError('');
    setIsLoadingPrompt(true);

    try {
      const prompt = await extractPromptFromImage(imageFile.file);
      setExtractedPrompt(prompt);
    } catch (err) {
      console.error(err);
      setError('Failed to extract prompt. Please try another image.');
    } finally {
      setIsLoadingPrompt(false);
    }
  }, []);

  const handleUserImageUpload = useCallback((imageFile: ImageFile) => {
    setUserImage(imageFile);
    setGeneratedImage('');
    setError('');
  }, []);
  
  const handleGenerateClick = async () => {
    if (!userImage || !extractedPrompt) {
        setError('Please upload your image and ensure a prompt is extracted.');
        return;
    }
    
    setIsLoadingNewImage(true);
    setError('');
    
    try {
        const newImageBase64 = await recreateImageWithPrompt(userImage.file, extractedPrompt);
        setGeneratedImage(`data:image/png;base64,${newImageBase64}`);
    } catch (err) {
        console.error(err);
        setError('Failed to generate the new image. Please try again.');
    } finally {
        setIsLoadingNewImage(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <main className="container mx-auto px-4 py-12">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            AI Style Transfer
          </h1>
          <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
            Extract the artistic prompt from any AI image, then apply that style to your own photos.
          </p>
        </header>

        {error && (
            <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg relative mb-8 text-center" role="alert">
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mb-12">
          {/* Step 1: Extract Prompt */}
          <div className="space-y-6 p-6 bg-gray-800/20 border border-gray-700 rounded-xl">
            <h2 className="text-2xl font-bold flex items-center gap-2">
                <span className="bg-purple-500 text-white rounded-full h-8 w-8 flex items-center justify-center font-bold">1</span>
                Extract Style Prompt
            </h2>
            {styleImage ? (
                <div className="space-y-4">
                    <img src={styleImage.previewUrl} alt="Style reference" className="w-full h-auto object-cover rounded-lg" />
                    {isLoadingPrompt ? (
                        <Spinner message="Extracting prompt..." />
                    ) : extractedPrompt ? (
                        <PromptDisplay prompt={extractedPrompt} />
                    ) : null}
                     <button onClick={() => setStyleImage(null)} className="w-full text-center py-2 text-sm text-gray-400 hover:text-white">
                        Use a different image
                    </button>
                </div>
            ) : (
                <ImageUploader 
                    onImageUpload={handleStyleImageUpload}
                    title="Upload AI Image"
                    subtitle="Upload an AI-generated image to extract its style."
                />
            )}
          </div>

          {/* Step 2: Recreate Image */}
          <div className={`space-y-6 p-6 bg-gray-800/20 border border-gray-700 rounded-xl transition-opacity duration-500 ${!extractedPrompt ? 'opacity-50' : 'opacity-100'}`}>
             <h2 className="text-2xl font-bold flex items-center gap-2">
                <span className={`bg-purple-500 text-white rounded-full h-8 w-8 flex items-center justify-center font-bold ${!extractedPrompt ? 'bg-gray-600' : 'bg-purple-500'}`}>2</span>
                Apply Style to Your Image
            </h2>
            {userImage ? (
                 <div className="space-y-4">
                    <img src={userImage.previewUrl} alt="User" className="w-full h-auto object-cover rounded-lg" />
                     <button onClick={() => setUserImage(null)} className="w-full text-center py-2 text-sm text-gray-400 hover:text-white">
                        Use a different photo
                    </button>
                </div>
            ) : (
                <ImageUploader 
                    onImageUpload={handleUserImageUpload}
                    title="Upload Your Photo"
                    subtitle="Upload a portrait, selfie, or any photo you want to restyle."
                    disabled={!extractedPrompt}
                />
            )}
             {userImage && !isLoadingNewImage && !generatedImage && (
                <button 
                    onClick={handleGenerateClick}
                    disabled={!userImage || !extractedPrompt || isLoadingNewImage}
                    className="w-full flex items-center justify-center gap-3 py-3 px-6 bg-gradient-to-r from-pink-500 to-orange-400 text-white font-bold rounded-lg hover:from-pink-600 hover:to-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                >
                    <WandIcon className="w-6 h-6"/>
                    Generate Your Image
                </button>
             )}
              {isLoadingNewImage && <Spinner message="Generating new image..." />}
          </div>
        </div>

        {generatedImage && styleImage && (
          <div className="mt-16 p-8 bg-gray-800/20 border border-gray-700 rounded-xl">
            <ResultDisplay 
                originalImageUrl={styleImage.previewUrl}
                generatedImageUrl={generatedImage}
                prompt={extractedPrompt}
            />
             <div className="text-center mt-8">
                <button 
                    onClick={() => {
                        setStyleImage(null);
                        setUserImage(null);
                        setExtractedPrompt('');
                        setGeneratedImage('');
                        setError('');
                    }}
                    className="px-8 py-3 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 transition-colors"
                >
                    Start Over
                </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
