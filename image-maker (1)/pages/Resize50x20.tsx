import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

const Resize50x20: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [dpi, setDpi] = useState<string>('300');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MM_TO_INCH = 0.0393701;
  const FIXED_WIDTH_MM = 50;
  const FIXED_HEIGHT_MM = 20;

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
      setError('Please select a signature image first.');
      return;
    }
    const dpiValue = parseInt(dpi, 10);
    if (isNaN(dpiValue) || dpiValue <= 0) {
      setError('Please enter a valid positive number for DPI.');
      return;
    }

    const newWidth = Math.round(FIXED_WIDTH_MM * MM_TO_INCH * dpiValue);
    const newHeight = Math.round(FIXED_HEIGHT_MM * MM_TO_INCH * dpiValue);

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
          setProcessedImageUrl(canvas.toDataURL('image/png'));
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
  }, [originalImage, dpi]);
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Resize Signature (50mm x 20mm)">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Signature</h3>
          <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" ref={fileInputRef} />
          <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
            {originalImage ? `Selected: ${originalImage.name}` : 'Choose a Signature Image'}
          </button>
        </div>

        {originalImageUrl && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Set Print Quality (DPI)</h3>
            <div className="max-w-xs mx-auto">
              <label htmlFor="dpi" className="block text-sm font-medium text-gray-500 dark:text-gray-400">DPI (Dots Per Inch)</label>
              <input type="number" id="dpi" value={dpi} onChange={(e) => setDpi(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500" />
            </div>
            <p className="text-center text-sm text-gray-500 mt-2">Common values: 72 for web, 300 for print.</p>
          </div>
        )}
        
        {originalImage && (
            <div>
                 <h3 className="text-lg font-medium mb-2">3. Process Signature</h3>
                 <button onClick={handleResize} disabled={isProcessing} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400">
                    {isProcessing ? 'Resizing...' : 'Resize to 50mm x 20mm'}
                  </button>
            </div>
        )}

        {error && <p className="text-red-500 text-center">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {originalImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Original</h4>
              <img src={originalImageUrl} alt="Original" className="max-w-full h-auto mx-auto rounded-md shadow-md bg-gray-200 p-2" />
            </div>
          )}
          {processedImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Resized</h4>
              <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md bg-gray-200 p-2" />
              <a href={processedImageUrl} download={`resized-50x20mm-${originalImage?.name || 'signature'}.png`} className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
                Download Resized Signature
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};

export default Resize50x20;