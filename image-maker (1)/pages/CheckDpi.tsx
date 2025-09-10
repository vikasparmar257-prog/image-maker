import React, { useState, useRef, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

interface Dimensions {
    width: number;
    height: number;
}

const CheckDpi: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageFile(file || null);
    setError(''); // Reset error on new file selection
  };
  
  useEffect(() => {
    if (!imageFile) {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        setImageUrl('');
        setDimensions(null);
        return;
    }
      
    const objectUrl = URL.createObjectURL(imageFile);
    setImageUrl(objectUrl);
    setDimensions(null); // Reset dimensions while new image loads

    const img = new Image();
    img.onload = () => {
        setDimensions({ width: img.width, height: img.height });
    };
    img.onerror = () => {
        setError("Could not load the image. It may be corrupted or in an unsupported format.");
    }
    img.src = objectUrl;

    return () => {
        URL.revokeObjectURL(objectUrl);
    }
      
  }, [imageFile]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  const renderPrintSizeTable = () => {
    if (!dimensions) return null;
    const dpis = [72, 96, 150, 200, 300, 600];
    return (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
              <tr>
                <th scope="col" className="px-6 py-3">DPI (Quality)</th>
                <th scope="col" className="px-6 py-3">Print Size (inches)</th>
                <th scope="col" className="px-6 py-3">Print Size (cm)</th>
              </tr>
            </thead>
            <tbody>
              {dpis.map(dpi => {
                const widthIn = (dimensions.width / dpi).toFixed(2);
                const heightIn = (dimensions.height / dpi).toFixed(2);
                const widthCm = (parseFloat(widthIn) * 2.54).toFixed(2);
                const heightCm = (parseFloat(heightIn) * 2.54).toFixed(2);
                return (
                  <tr key={dpi} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{dpi}</td>
                    <td className="px-6 py-4">{`${widthIn}" x ${heightIn}"`}</td>
                    <td className="px-6 py-4">{`${widthCm}cm x ${heightCm}cm`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
  }

  return (
    <ToolLayout title="Check Image DPI">
        <p className="text-center text-gray-600 dark:text-gray-400 mb-6 -mt-2">
            Upload an image to see its pixel dimensions and potential print sizes at different DPIs.
        </p>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Image</h3>
          <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" ref={fileInputRef} />
          <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
            {imageFile ? `Selected: ${imageFile.name}` : 'Choose an Image'}
          </button>
        </div>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {imageUrl && !error && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Preview</h4>
              <img src={imageUrl} alt="Uploaded preview" className="max-w-full h-auto max-h-64 mx-auto rounded-md shadow-md" />
            </div>
        )}

        {dimensions && (
            <div>
                 <h3 className="text-lg font-medium mb-2 text-center">2. Image Information</h3>
                 <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-xl">
                        <span className="font-bold">{dimensions.width}</span> pixels (width) x <span className="font-bold">{dimensions.height}</span> pixels (height)
                    </p>
                 </div>
                 <h4 className="text-md font-medium my-4 text-center">Potential Print Sizes:</h4>
                 {renderPrintSizeTable()}
            </div>
        )}

      </div>
    </ToolLayout>
  );
};
export default CheckDpi;