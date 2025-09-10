import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

type FlipDirection = 'horizontal' | 'vertical';

const FlipImage: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!originalImage) {
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
      setOriginalImageUrl('');
      setProcessedImageUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(originalImage);
    setOriginalImageUrl(objectUrl);
    setProcessedImageUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [originalImage]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      setError('');
    }
  };

  const applyFlip = useCallback((direction: FlipDirection) => {
    if (!originalImage || !processedImageUrl) {
      setError('Please select an image first.');
      return;
    }
    
    setIsProcessing(true);
    setError('');

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
          setError('Could not get canvas context.');
          setIsProcessing(false);
          return;
      }

      canvas.width = img.width;
      canvas.height = img.height;

      if (direction === 'horizontal') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      } else { // vertical
        ctx.translate(0, canvas.height);
        ctx.scale(1, -1);
      }
      
      ctx.drawImage(img, 0, 0);

      setProcessedImageUrl(canvas.toDataURL(originalImage.type));
      setIsProcessing(false);
    };
    img.onerror = () => {
      setError('Failed to load the image file. It might be corrupted.');
      setIsProcessing(false);
    };

    // Use the processed image URL for subsequent flips.
    // This is safe because after the first flip, it becomes a data URL.
    img.src = processedImageUrl; 
  }, [originalImage, processedImageUrl]);
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Flip Image">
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

        {originalImageUrl && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Flip</h3>
            <div className="flex justify-center space-x-4">
              <button onClick={() => applyFlip('horizontal')} disabled={isProcessing} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400">Flip Horizontal</button>
              <button onClick={() => applyFlip('vertical')} disabled={isProcessing} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400">Flip Vertical</button>
            </div>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}

        <div className="text-center mt-4">
          {isProcessing && <p className="text-lg">Flipping...</p>}
          {processedImageUrl && !isProcessing && (
            <div className="inline-block">
              <h4 className="font-semibold mb-2">Preview</h4>
              <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
              <a
                href={processedImageUrl}
                download={`flipped-${originalImage?.name || 'image'}`}
                className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                Download Flipped Image
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
export default FlipImage;