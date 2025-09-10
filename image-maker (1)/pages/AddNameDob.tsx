import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

const AddNameDob: React.FC = () => {
  const [baseImage, setBaseImage] = useState<File | null>(null);
  const [baseImageUrl, setBaseImageUrl] = useState<string>('');
  const [name, setName] = useState<string>('Your Name');
  const [dob, setDob] = useState<string>('01/01/2000');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for the base image object URL
    return () => {
      if (baseImageUrl) URL.revokeObjectURL(baseImageUrl);
    };
  }, [baseImageUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBaseImage(file);
      setBaseImageUrl(URL.createObjectURL(file));
      setProcessedImageUrl('');
      setError('');
    }
  };

  const applyText = useCallback(() => {
    if (!baseImage) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setError('Could not process image.');
        return;
      }
      ctx.drawImage(img, 0, 0);

      // Add a white bar at the bottom
      const barHeight = Math.max(60, img.height * 0.1);
      ctx.fillStyle = 'white';
      ctx.fillRect(0, img.height - barHeight, img.width, barHeight);

      // Add text
      const fontSize = barHeight * 0.3;
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.fillStyle = 'black';
      ctx.textAlign = 'center';

      const textToDisplay = `${name} - ${dob}`;
      ctx.fillText(textToDisplay, img.width / 2, img.height - barHeight / 2 + fontSize / 3);
      
      setProcessedImageUrl(canvas.toDataURL(baseImage.type));
    };
    img.onerror = () => setError('Failed to load image.');
    img.src = baseImageUrl;

  }, [baseImage, baseImageUrl, name, dob]);

  useEffect(() => {
    if (baseImageUrl) {
        const debounce = setTimeout(() => applyText(), 300);
        return () => clearTimeout(debounce);
    }
  }, [baseImageUrl, name, dob, applyText]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Add Name & DOB on Photo">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Photo</h3>
          <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" ref={fileInputRef} />
          <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
            {baseImage ? `Selected: ${baseImage.name}` : 'Choose a Photo'}
          </button>
        </div>

        {baseImageUrl && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Enter Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium">Date of Birth</label>
                <input type="text" value={dob} onChange={(e) => setDob(e.target.value)} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2" placeholder="DD/MM/YYYY" />
              </div>
            </div>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {processedImageUrl && (
          <div className="text-center">
            <h3 className="text-lg font-medium mb-2">3. Preview & Download</h3>
            <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
            <a href={processedImageUrl} download={`processed-${baseImage?.name}`} className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
              Download Photo
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default AddNameDob;