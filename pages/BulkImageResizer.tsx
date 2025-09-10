import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

interface ProcessedImage {
  name: string;
  url: string;
}

const BulkImageResizer: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [width, setWidth] = useState<string>('800');
  const [height, setHeight] = useState<string>('600');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for processed image URLs
    return () => {
      processedImages.forEach(image => {
        if (image.url.startsWith('blob:')) {
          URL.revokeObjectURL(image.url);
        }
      });
    };
  }, [processedImages]);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setProcessedImages([]);
      setError('');
    }
  };

  const resizeSingleImage = (file: File, newWidth: number, newHeight: number): Promise<ProcessedImage> => {
    return new Promise((resolve, reject) => {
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
                    // Note: canvas.toDataURL() is used here, which doesn't need revoking.
                    // If it were canvas.toBlob() -> URL.createObjectURL(), cleanup would be needed.
                    resolve({ name: file.name, url: canvas.toDataURL(file.type) });
                } else {
                    reject(new Error(`Could not process ${file.name}`));
                }
            };
            img.onerror = () => reject(new Error(`Failed to load ${file.name}`));
            img.src = event.target?.result as string;
        };
        reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
        reader.readAsDataURL(file);
    });
  };

  const handleResize = useCallback(async () => {
    if (files.length === 0) {
      setError('Please select one or more images first.');
      return;
    }
    const newWidth = parseInt(width, 10);
    const newHeight = parseInt(height, 10);
    if (isNaN(newWidth) || isNaN(newHeight) || newWidth <= 0 || newHeight <= 0) {
      setError('Please enter valid positive numbers for width and height.');
      return;
    }

    setIsProcessing(true);
    setError('');
    setProcessedImages([]);

    const promises = files.map(file => resizeSingleImage(file, newWidth, newHeight));
    
    try {
        const results = await Promise.all(promises);
        setProcessedImages(results);
    } catch (err) {
        setError((err as Error).message || 'An error occurred during resizing.');
    } finally {
        setIsProcessing(false);
    }
  }, [files, width, height]);
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Pi7 Bulk Image Resizer">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Images</h3>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
            ref={fileInputRef}
          />
          <button 
            onClick={triggerFileSelect}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            {files.length > 0 ? `${files.length} image(s) selected` : 'Choose Images'}
          </button>
        </div>

        {files.length > 0 && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Set Dimensions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="width" className="block text-sm font-medium">Width (px)</label>
                <input type="number" id="width" value={width} onChange={(e) => setWidth(e.target.value)} className="mt-1 block w-full input" />
              </div>
              <div>
                <label htmlFor="height" className="block text-sm font-medium">Height (px)</label>
                <input type="number" id="height" value={height} onChange={(e) => setHeight(e.target.value)} className="mt-1 block w-full input" />
              </div>
            </div>
          </div>
        )}
        
        {files.length > 0 && (
            <div>
                 <h3 className="text-lg font-medium mb-2">3. Process Images</h3>
                 <button
                    onClick={handleResize}
                    disabled={isProcessing}
                    className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400"
                  >
                    {isProcessing ? `Resizing ${files.length} images...` : `Resize ${files.length} Images`}
                  </button>
            </div>
        )}

        {error && <p className="text-red-500 text-center">{error}</p>}

        {processedImages.length > 0 && (
            <div className="space-y-4 pt-4 border-t">
                <h3 className="text-xl font-bold text-center">Results</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {processedImages.map((img, index) => (
                        <div key={index} className="border rounded-lg p-4 text-center bg-white dark:bg-gray-800 shadow-md">
                            <img src={img.url} alt={`Resized preview of ${img.name}`} className="max-w-full h-32 mx-auto object-contain mb-2 rounded"/>
                            <p className="text-sm font-medium truncate" title={img.name}>{img.name}</p>
                            <a
                                href={img.url}
                                download={`resized-${img.name}`}
                                className="mt-3 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-1 px-4 text-sm rounded-lg transition"
                            >
                                Download
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default BulkImageResizer;