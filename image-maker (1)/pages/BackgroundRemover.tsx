import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
import { GoogleGenAI, Modality } from '@google/genai';

const BackgroundRemover: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for original image URL
    return () => {
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
    };
  }, [originalImageUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setProcessedImageUrl('');
      setError('');
    }
  };
  
  const fileToGenerativePart = async (file: File) => {
    const base64encodedData = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return {
      inlineData: {
        data: base64encodedData,
        mimeType: file.type,
      },
    };
  };

  const handleRemoveBackground = async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsProcessing(true);
    setError('');
    setProcessedImageUrl('');
    setStatus('Initializing AI...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      setStatus('Uploading image...');
      const imagePart = await fileToGenerativePart(originalImage);
      
      const prompt = "Please remove the background from this image, leaving only the main subject with a transparent background.";
      
      setStatus('AI is removing the background...');
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [imagePart, { text: prompt }],
        },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      setStatus('Processing response...');
      const imageOutputPart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
      
      if (imageOutputPart?.inlineData) {
        const base64ImageBytes = imageOutputPart.inlineData.data;
        const mimeType = imageOutputPart.inlineData.mimeType;
        const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
        setProcessedImageUrl(imageUrl);
      } else {
          const textResponse = response.text?.trim();
          setError(`AI could not process the image. Reason: ${textResponse || 'Unknown error. The model may not have returned an image.'}`);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while communicating with the AI. Please try again.');
    } finally {
      setIsProcessing(false);
      setStatus('');
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="AI Background Remover">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Image</h3>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            ref={fileInputRef}
          />
          <button 
            onClick={triggerFileSelect}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            {originalImage ? `Selected: ${originalImage.name}` : 'Choose an Image'}
          </button>
        </div>

        {originalImage && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Process Image</h3>
            <button
              onClick={handleRemoveBackground}
              disabled={isProcessing}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Working its magic...' : 'Remove Background'}
            </button>
          </div>
        )}

        {isProcessing && <p className="text-center text-indigo-600 dark:text-indigo-400 font-semibold">{status}</p>}
        {error && <p className="text-red-500 text-center font-semibold">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start mt-4">
          {originalImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2 text-gray-700 dark:text-gray-300">Original</h4>
              <img src={originalImageUrl} alt="Original" className="max-w-full h-auto mx-auto rounded-md shadow-lg" />
            </div>
          )}
          {processedImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2 text-gray-700 dark:text-gray-300">Background Removed</h4>
              <div className="checkerboard rounded-md shadow-lg inline-block p-2">
                <img src={processedImageUrl} alt="Background removed" className="max-w-full h-auto mx-auto" />
              </div>
              <a
                href={processedImageUrl}
                download={`background-removed-${originalImage?.name.replace(/\.[^/.]+$/, "")}.png`}
                className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                Download Image (PNG)
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};

export default BackgroundRemover;