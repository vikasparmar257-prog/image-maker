import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

type BackgroundType = 'white' | 'black' | 'blur';

const InstagramResize: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [background, setBackground] = useState<BackgroundType>('white');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for original image URL (used for preview)
    if (!originalImage) {
        if(originalImageUrl) URL.revokeObjectURL(originalImageUrl);
        setOriginalImageUrl('');
        return;
    }
    const objectUrl = URL.createObjectURL(originalImage);
    setOriginalImageUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [originalImage]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      setProcessedImageUrl('');
      setError('');
    }
  };

  const handleResize = useCallback(() => {
    if (!originalImage) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const targetSize = 1080;
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setError('Could not process image.');
            return;
          }
          
          // Background
          if (background === 'blur') {
              ctx.filter = 'blur(20px)';
              ctx.drawImage(img, 0, 0, targetSize, targetSize);
              ctx.filter = 'none';
          } else {
              ctx.fillStyle = background;
              ctx.fillRect(0, 0, targetSize, targetSize);
          }
          
          // Foreground image (fit inside)
          const hRatio = targetSize / img.width;
          const vRatio = targetSize / img.height;
          const ratio = Math.min(hRatio, vRatio);
          const newWidth = img.width * ratio;
          const newHeight = img.height * ratio;
          const x = (targetSize - newWidth) / 2;
          const y = (targetSize - newHeight) / 2;
          
          ctx.drawImage(img, x, y, newWidth, newHeight);
          
          setProcessedImageUrl(canvas.toDataURL('image/jpeg', 0.9));
        };
        img.onerror = () => setError('Failed to load image for processing.');
        img.src = event.target?.result as string;
    };
    reader.onerror = () => setError("Failed to read the image file.");
    reader.readAsDataURL(originalImage);

  }, [originalImage, background]);

  useEffect(() => {
    handleResize();
  }, [originalImage, background, handleResize]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Resize for Instagram (No Crop)">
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
            <h3 className="text-lg font-medium mb-2">2. Choose Background</h3>
            <div className="flex justify-center space-x-2">
                <button onClick={() => setBackground('white')} className={`px-4 py-2 rounded-lg font-semibold ${background === 'white' ? 'bg-teal-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>White</button>
                <button onClick={() => setBackground('black')} className={`px-4 py-2 rounded-lg font-semibold ${background === 'black' ? 'bg-teal-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Black</button>
                <button onClick={() => setBackground('blur')} className={`px-4 py-2 rounded-lg font-semibold ${background === 'blur' ? 'bg-teal-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Blur</button>
            </div>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {processedImageUrl && (
          <div className="text-center">
            <h3 className="text-lg font-medium mb-2">3. Preview & Download</h3>
            <img src={processedImageUrl} alt="Instagram No-Crop" className="max-w-sm w-full h-auto mx-auto rounded-md shadow-md" />
            <a href={processedImageUrl} download={`instagram-${originalImage?.name}`} className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
              Download for Instagram
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default InstagramResize;