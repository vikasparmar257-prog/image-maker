import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

const WatermarkImage: React.FC = () => {
  const [baseImage, setBaseImage] = useState<File | null>(null);
  const [baseImageUrl, setBaseImageUrl] = useState<string>('');
  const [watermarkText, setWatermarkText] = useState<string>('Your Watermark');
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [opacity, setOpacity] = useState<number>(0.5);
  const [fontSize, setFontSize] = useState<number>(48);
  const [position, setPosition] = useState<string>('center');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for the base image object URL (used for preview)
    if (!baseImage) {
      if (baseImageUrl) URL.revokeObjectURL(baseImageUrl);
      setBaseImageUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(baseImage);
    setBaseImageUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [baseImage]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBaseImage(file);
      setProcessedImageUrl('');
      setError('');
    }
  };

  const applyWatermark = useCallback(() => {
    if (!baseImage) {
      return;
    }
    setIsProcessing(true);
    setError('');
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setError('Could not process image.');
            setIsProcessing(false);
            return;
          }

          ctx.drawImage(img, 0, 0);

          // Apply watermark
          ctx.font = `${fontSize}px Arial`;
          ctx.globalAlpha = opacity;
          ctx.fillStyle = textColor;
          
          const textMetrics = ctx.measureText(watermarkText);
          let x = 0, y = 0;
          const margin = 20;

          switch (position) {
            case 'topLeft':
              x = margin;
              y = fontSize + margin;
              break;
            case 'topCenter':
              x = (canvas.width - textMetrics.width) / 2;
              y = fontSize + margin;
              break;
            case 'topRight':
              x = canvas.width - textMetrics.width - margin;
              y = fontSize + margin;
              break;
            case 'centerLeft':
                x = margin;
                y = canvas.height / 2 + fontSize / 4;
                break;
            case 'center':
              x = (canvas.width - textMetrics.width) / 2;
              y = canvas.height / 2 + fontSize / 4;
              break;
            case 'centerRight':
                x = canvas.width - textMetrics.width - margin;
                y = canvas.height / 2 + fontSize / 4;
                break;
            case 'bottomLeft':
              x = margin;
              y = canvas.height - margin;
              break;
            case 'bottomCenter':
              x = (canvas.width - textMetrics.width) / 2;
              y = canvas.height - margin;
              break;
            case 'bottomRight':
              x = canvas.width - textMetrics.width - margin;
              y = canvas.height - margin;
              break;
          }
          
          ctx.fillText(watermarkText, x, y);
          
          setProcessedImageUrl(canvas.toDataURL(baseImage.type));
          setIsProcessing(false);
        };
        img.onerror = () => {
          setError('Failed to load image.');
          setIsProcessing(false);
        };
        img.src = event.target?.result as string;
    };
    reader.onerror = () => {
        setError('Failed to read file for processing.');
        setIsProcessing(false);
    }
    reader.readAsDataURL(baseImage);

  }, [baseImage, watermarkText, textColor, opacity, fontSize, position]);

  useEffect(() => {
    if (baseImage) {
        const debounce = setTimeout(() => {
            applyWatermark();
        }, 300); // Debounce to avoid re-rendering on every settings change
        return () => clearTimeout(debounce);
    }
  }, [baseImage, watermarkText, textColor, opacity, fontSize, position, applyWatermark]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Watermark Image">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Image</h3>
          <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" ref={fileInputRef} />
          <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
            {baseImage ? `Selected: ${baseImage.name}` : 'Choose an Image'}
          </button>
        </div>

        {baseImageUrl && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Watermark Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Watermark Text</label>
                <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium">Text Color</label>
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="mt-1 block w-full h-10 p-1 border rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium">Font Size ({fontSize}px)</label>
                <input type="range" min="10" max="200" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium">Opacity ({opacity.toFixed(1)})</label>
                <input type="range" min="0" max="1" step="0.1" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium">Position</label>
                <select value={position} onChange={(e) => setPosition(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2">
                  <option value="topLeft">Top Left</option>
                  <option value="topCenter">Top Center</option>
                  <option value="topRight">Top Right</option>
                  <option value="centerLeft">Center Left</option>
                  <option value="center">Center</option>
                  <option value="centerRight">Center Right</option>
                  <option value="bottomLeft">Bottom Left</option>
                  <option value="bottomCenter">Bottom Center</option>
                  <option value="bottomRight">Bottom Right</option>
                </select>
              </div>
            </div>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {processedImageUrl && (
          <div className="text-center">
            <h3 className="text-lg font-medium mb-2">3. Preview & Download</h3>
            <img src={processedImageUrl} alt="Watermarked" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
            <a href={processedImageUrl} download={`watermarked-${baseImage?.name}`} className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
              Download Watermarked Image
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default WatermarkImage;