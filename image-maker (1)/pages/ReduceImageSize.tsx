import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

// Result data structure
interface ProcessedImage {
  originalName: string;
  originalSize: number;
  processedUrl: string;
  processedSize: number;
}

const ReduceImageSize: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [processedImages, setProcessedImages] = useState<ProcessedImage[]>([]);
  const [targetSize, setTargetSize] = useState<string>('100');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropzoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Cleanup function to revoke object URLs from processed images
    return () => {
      processedImages.forEach(image => {
        if (image.processedUrl.startsWith('blob:')) {
          URL.revokeObjectURL(image.processedUrl);
        }
      });
    };
  }, [processedImages]);

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.add('border-teal-500', 'bg-teal-50', 'dark:bg-teal-900/20');
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.remove('border-teal-500', 'bg-teal-50', 'dark:bg-teal-900/20');
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropzoneRef.current) {
      dropzoneRef.current.classList.remove('border-teal-500', 'bg-teal-50', 'dark:bg-teal-900/20');
    }
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  }, []);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
    // Reset file input to allow selecting the same file again
    e.target.value = '';
  };

  const handleFiles = (fileList: FileList) => {
    const currentFiles = files.map(f => f.name);
    const newFiles = Array.from(fileList)
      .filter(file => file.type.startsWith('image/'))
      .filter(file => !currentFiles.includes(file.name)); // Prevent duplicates

    if (newFiles.length !== fileList.length) {
      setError('Some files were not images or were duplicates and have been ignored.');
    } else {
      setError('');
    }
    if (newFiles.length + files.length > 10) {
      setError('You can process a maximum of 10 images at once.');
      const spaceLeft = 10 - files.length;
      setFiles(prevFiles => [...prevFiles, ...newFiles.slice(0, spaceLeft)]);
    } else {
      setFiles(prevFiles => [...prevFiles, ...newFiles]);
    }
    setProcessedImages([]);
  };

  // The core compression logic
  const compressImage = async (file: File, targetKb: number): Promise<ProcessedImage> => {
    const targetBytes = targetKb * 1024;

    // Optimization: If original is a JPG and already smaller, no need to recompress.
    if (file.type === 'image/jpeg' && file.size <= targetBytes) {
        return {
            originalName: file.name,
            originalSize: file.size,
            processedUrl: URL.createObjectURL(file),
            processedSize: file.size,
        };
    }

    const imageBitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Could not get canvas context');
    }

    let currentWidth = imageBitmap.width;
    let currentHeight = imageBitmap.height;
    let finalBlob: Blob | null = null;
    
    // Scale down very large images from the start to avoid canvas memory issues
    const MAX_DIMENSION = 4096;
    if (currentWidth > MAX_DIMENSION || currentHeight > MAX_DIMENSION) {
        const aspectRatio = currentWidth / currentHeight;
        if (currentWidth > currentHeight) {
            currentWidth = MAX_DIMENSION;
            currentHeight = MAX_DIMENSION / aspectRatio;
        } else {
            currentHeight = MAX_DIMENSION;
            currentWidth = MAX_DIMENSION * aspectRatio;
        }
    }

    // Attempt to compress by adjusting quality first, then by reducing dimensions.
    while (!finalBlob) {
        canvas.width = Math.round(currentWidth);
        canvas.height = Math.round(currentHeight);
        ctx.drawImage(imageBitmap, 0, 0, canvas.width, canvas.height);

        // Binary search for the best quality
        let minQuality = 0;
        let maxQuality = 1;
        let bestBlobInRound: Blob | null = null;

        for (let i = 0; i < 10; i++) {
            const quality = (minQuality + maxQuality) / 2;
            const blob: Blob | null = await new Promise(res => canvas.toBlob(res, 'image/jpeg', quality));
            if (!blob) continue;

            if (blob.size <= targetBytes) {
                bestBlobInRound = blob;
                minQuality = quality; // Try for even better quality
            } else {
                maxQuality = quality; // Need to reduce quality
            }
        }
        
        if (bestBlobInRound) {
            finalBlob = bestBlobInRound;
            // Success: we found a good quality setting at the current dimensions
            break;
        }

        // If no blob was found, it means even quality 0 is too big.
        // We must reduce dimensions.
        if (currentWidth < 200 || currentHeight < 200) {
            // Dimensions are getting too small, stop here and return the smallest possible.
            finalBlob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0));
            break;
        }

        // Reduce dimensions by 10% for the next iteration.
        currentWidth *= 0.9;
        currentHeight *= 0.9;
    }
    
    if (!finalBlob) {
         throw new Error('Could not generate compressed image.');
    }

    return {
        originalName: file.name,
        originalSize: file.size,
        processedUrl: URL.createObjectURL(finalBlob),
        processedSize: finalBlob.size,
    };
  };

  const handleProcess = async () => {
    if (files.length === 0) {
      setError('Please select one or more images first.');
      return;
    }
    const targetKb = parseInt(targetSize, 10);
    if (isNaN(targetKb) || targetKb <= 0) {
      setError('Please enter a valid positive target size in KB.');
      return;
    }

    setIsProcessing(true);
    setError('');
    setProcessedImages([]);

    const promises = files.map(file => compressImage(file, targetKb));
    
    try {
      const results = await Promise.all(promises);
      setProcessedImages(results);
    } catch (err) {
      console.error(err);
      setError('An error occurred during compression. One or more images may have failed.');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Reduce Image Size In KB">
      <p className="text-center text-gray-600 dark:text-gray-400 mb-6 -mt-2">
        Compress an image to 20kb, 50kb, 100KB, 200KB, or any other size.
      </p>
      <div className="space-y-6">
        <div
          ref={dropzoneRef}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer transition-colors duration-300"
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={handleFileChange}
            className="hidden"
            ref={fileInputRef}
          />
          <p className="text-gray-500 dark:text-gray-400 mb-4">Select Or Drag & Drop Images Here</p>
          <button 
            type="button"
            onClick={triggerFileSelect}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            Select Images
          </button>
        </div>

        {files.length > 0 && (
          <div className="p-2 border rounded-md">
            <h4 className="font-semibold text-sm mb-2">Selected Files ({files.length}/10):</h4>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 text-xs">
              {files.map((file, index) => (
                <li key={index} className="bg-gray-100 dark:bg-gray-700 text-center truncate p-1 border rounded" title={file.name}>
                  {file.name}
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {files.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg shadow-inner">
                <div className="flex items-center">
                    <label htmlFor="size-input" className="font-medium text-gray-700 dark:text-gray-300 mr-2">Size:</label>
                    <input
                      id="size-input"
                      type="number"
                      value={targetSize}
                      onChange={(e) => setTargetSize(e.target.value)}
                      className="w-24 text-center block px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                      aria-label="Target size in KB"
                    />
                    <span className="inline-flex items-center px-3 py-2 rounded-r-md border border-l-0 border-gray-300 bg-gray-200 text-gray-800 font-bold text-sm dark:bg-gray-600 dark:border-gray-600 dark:text-gray-300">
                      Kb
                    </span>
                </div>
                <button
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-md transition disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm"
                  >
                    {isProcessing ? 'Reducing...' : 'Reduce Size'}
                </button>
            </div>
        )}
        
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            Note:- You Can Compress 10 Images At Once
        </p>

        {error && <p className="text-red-500 text-center font-semibold">{error}</p>}

        {processedImages.length > 0 && (
            <div className="space-y-4 pt-4 border-t">
                <h3 className="text-xl font-bold text-center text-gray-800 dark:text-gray-200">Results</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {processedImages.map((img, index) => (
                        <div key={index} className="border rounded-lg p-4 text-center bg-white dark:bg-gray-800 shadow-md">
                            <img src={img.processedUrl} alt={`Compressed preview of ${img.originalName}`} className="max-w-full h-32 mx-auto object-contain mb-2 rounded"/>
                            <p className="text-sm font-medium truncate" title={img.originalName}>{img.originalName}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatSize(img.originalSize)} → <span className="font-bold text-green-600 dark:text-green-400">{formatSize(img.processedSize)}</span>
                            </p>
                            <a
                                href={img.processedUrl}
                                download={`compressed-${img.originalName.replace(/\.[^/.]+$/, "")}.jpg`}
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
export default ReduceImageSize;