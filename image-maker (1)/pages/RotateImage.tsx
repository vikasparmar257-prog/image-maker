import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

const RotateImage: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [rotation, setRotation] = useState<number>(0); // Store rotation in degrees
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for original image URL
    return () => {
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
    };
  }, [originalImageUrl]);

  useEffect(() => {
    // Cleanup for processed image URL, if it's a blob and different from original
    return () => {
      if (processedImageUrl && processedImageUrl.startsWith('blob:') && processedImageUrl !== originalImageUrl) {
        URL.revokeObjectURL(processedImageUrl);
      }
    };
  }, [processedImageUrl, originalImageUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      const url = URL.createObjectURL(file);
      setOriginalImageUrl(url);
      setProcessedImageUrl(url); // Initially, processed is same as original
      setRotation(0);
      setError('');
    }
  };

  const applyRotation = useCallback((degree: number) => {
    const newRotation = (rotation + degree + 360) % 360;
    setRotation(newRotation);
    handleProcess(newRotation);
  }, [rotation, originalImage]);


  const handleProcess = useCallback((currentRotation: number) => {
    if (!originalImage) {
      setError('Please select an image first.');
      return;
    }
    
    setIsProcessing(true);
    setError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result !== 'string') {
        setError('Failed to read image data.');
        setIsProcessing(false);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            setError('Could not get canvas context.');
            setIsProcessing(false);
            return;
        }

        const rad = currentRotation * Math.PI / 180;
        const sin = Math.sin(rad);
        const cos = Math.cos(rad);
        const absSin = Math.abs(sin);
        const absCos = Math.abs(cos);
        const newWidth = img.width * absCos + img.height * absSin;
        const newHeight = img.width * absSin + img.height * absCos;

        canvas.width = newWidth;
        canvas.height = newHeight;
        
        ctx.translate(newWidth / 2, newHeight / 2);
        ctx.rotate(rad);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        setProcessedImageUrl(canvas.toDataURL(originalImage.type));
        setIsProcessing(false);
      };
      img.onerror = () => {
        setError('Failed to load the image file. It may be corrupted.');
        setIsProcessing(false);
      };
      img.src = result;
    };
    reader.onerror = () => {
        setError('Failed to read the file.');
        setIsProcessing(false);
    }
    reader.readAsDataURL(originalImage);
  }, [originalImage]);
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Rotate Image">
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
            <h3 className="text-lg font-medium mb-2">2. Rotate</h3>
            <div className="flex justify-center space-x-4">
              <button onClick={() => applyRotation(-90)} disabled={isProcessing} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400">Rotate Left 90°</button>
              <button onClick={() => applyRotation(90)} disabled={isProcessing} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400">Rotate Right 90°</button>
              <button onClick={() => applyRotation(180)} disabled={isProcessing} className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg disabled:bg-gray-400">Rotate 180°</button>
            </div>
             <p className="text-center mt-2 font-semibold">Current Rotation: {rotation}°</p>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}

        <div className="text-center mt-4">
          {isProcessing && <p className="text-lg">Processing...</p>}
          {processedImageUrl && !isProcessing && (
            <div className="inline-block">
              <h4 className="font-semibold mb-2">Preview</h4>
              <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
              <a
                href={processedImageUrl}
                download={`rotated-${originalImage?.name || 'image'}`}
                className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                Download Rotated Image
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
export default RotateImage;