import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

const ResizeImageMm: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [width, setWidth] = useState<string>('100');
  const [height, setHeight] = useState<string>('150');
  const [dpi, setDpi] = useState<string>('300');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MM_TO_INCH = 0.0393701;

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

  const handleResize = useCallback(() => {
    if (!originalImage) {
      setError('Please select an image first.');
      return;
    }
    const dpiValue = parseInt(dpi, 10);
    const widthMm = parseFloat(width);
    const heightMm = parseFloat(height);

    if (isNaN(dpiValue) || dpiValue <= 0 || isNaN(widthMm) || widthMm <= 0 || isNaN(heightMm) || heightMm <= 0) {
      setError('Please enter valid positive numbers for all fields.');
      return;
    }

    const newWidth = Math.round(widthMm * MM_TO_INCH * dpiValue);
    const newHeight = Math.round(heightMm * MM_TO_INCH * dpiValue);

    setIsProcessing(true);
    setError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = newWidth;
        canvas.height = newHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, newWidth, newHeight);
          setProcessedImageUrl(canvas.toDataURL(originalImage.type));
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
  }, [originalImage, dpi, width, height]);
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Resize Image in Millimeter">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Image</h3>
          <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" ref={fileInputRef} />
          <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
            {originalImage ? `Selected: ${originalImage.name}` : 'Choose an Image'}
          </button>
        </div>

        {originalImageUrl && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Set Dimensions & Quality</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="width" className="block text-sm font-medium">Width (mm)</label>
                <input type="number" id="width" value={width} onChange={(e) => setWidth(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2" />
              </div>
              <div>
                <label htmlFor="height" className="block text-sm font-medium">Height (mm)</label>
                <input type="number" id="height" value={height} onChange={(e) => setHeight(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2" />
              </div>
               <div>
                <label htmlFor="dpi" className="block text-sm font-medium">DPI</label>
                <input type="number" id="dpi" value={dpi} onChange={(e) => setDpi(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2" />
              </div>
            </div>
          </div>
        )}
        
        {originalImage && (
            <div>
                 <h3 className="text-lg font-medium mb-2">3. Process Image</h3>
                 <button onClick={handleResize} disabled={isProcessing} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400">
                    {isProcessing ? 'Resizing...' : 'Resize Image'}
                  </button>
            </div>
        )}

        {error && <p className="text-red-500 text-center">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {originalImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Original</h4>
              <img src={originalImageUrl} alt="Original" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
            </div>
          )}
          {processedImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Resized</h4>
              <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
              <a href={processedImageUrl} download={`resized-mm-${originalImage?.name || 'image'}`} className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
                Download Resized Image
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};

export default ResizeImageMm;