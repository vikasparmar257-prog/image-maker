import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

const IncreaseImageSize: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [processedSize, setProcessedSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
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
      setOriginalSize(file.size);
      setProcessedImageUrl('');
      setProcessedSize(0);
      setError('');
    }
  };
  
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleProcess = useCallback(() => {
    if (!originalImage) {
      setError('Please select an image first.');
      return;
    }

    setIsProcessing(true);
    setError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          // Re-save at max quality to increase size.
          const dataUrl = canvas.toDataURL('image/jpeg', 1.0);
          setProcessedImageUrl(dataUrl);
          
          // Calculate new size
          const base64Data = dataUrl.split(',')[1];
          const newSize = (base64Data.length * 0.75); // Approximate size from base64
          setProcessedSize(newSize);

        } else {
          setError('Could not process the image.');
        }
        setIsProcessing(false);
      };
      img.onerror = () => {
        setError('Failed to load the image file.');
        setIsProcessing(false);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
        setError('Failed to read the file.');
        setIsProcessing(false);
    }
    reader.readAsDataURL(originalImage);
  }, [originalImage]);
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Increase Image Size in KB">
       <p className="text-center text-gray-600 dark:text-gray-400 mb-6 -mt-2">
        This tool re-saves your image at maximum quality to increase its file size.
      </p>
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
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? 'Processing...' : 'Increase Size'}
                  </button>
            </div>
        )}

        {error && <p className="text-red-500 text-center">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {originalImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Original</h4>
              <img src={originalImageUrl} alt="Original" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
              <p className="mt-2 text-sm">Size: {formatSize(originalSize)}</p>
            </div>
          )}
          {processedImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Processed</h4>
              <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
              <p className="mt-2 text-sm">New Size: <span className="font-bold text-green-600">{formatSize(processedSize)}</span></p>
              <a
                href={processedImageUrl}
                download={`increased-${originalImage?.name || 'image'}.jpg`}
                className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                Download Image
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};

export default IncreaseImageSize;