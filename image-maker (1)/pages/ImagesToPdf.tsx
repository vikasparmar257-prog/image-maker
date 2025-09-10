import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
// Using a dynamic import for pdf-lib to keep initial bundle size smaller
// In a real app with a bundler, this would create a separate chunk.
// Here we just use a Promise-based approach.
const loadPdfLib = () => import('pdf-lib');

const ImagesToPdf: React.FC = () => {
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for preview image URLs
    return () => {
      imageUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imageUrls]);

  useEffect(() => {
    // Cleanup for the generated PDF URL
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedImages(files);
      
      // Create and set new object URLs for previews
      const newImageUrls = files.map(file => URL.createObjectURL(file));
      setImageUrls(newImageUrls);

      setPdfUrl('');
      setError('');
    }
  };

  const handleCreatePdf = useCallback(async () => {
    if (selectedImages.length === 0) {
      setError('Please select at least one image.');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const { PDFDocument } = await loadPdfLib();
      const pdfDoc = await PDFDocument.create();

      for (const imageFile of selectedImages) {
        const imageBytes = await imageFile.arrayBuffer();
        let image;
        if (imageFile.type === 'image/jpeg') {
            image = await pdfDoc.embedJpg(imageBytes);
        } else if (imageFile.type === 'image/png') {
            image = await pdfDoc.embedPng(imageBytes);
        } else {
            console.warn(`Unsupported image type: ${imageFile.type}. Skipping.`);
            continue;
        }
        
        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

    } catch (err) {
      console.error(err);
      setError('An error occurred while creating the PDF. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }, [selectedImages]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="PDF Maker (Images to PDF)">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload Images</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Select one or more JPG/PNG images.</p>
          <input
            type="file"
            accept="image/jpeg,image/png"
            multiple
            onChange={handleImageChange}
            className="hidden"
            ref={fileInputRef}
          />
          <button 
            onClick={triggerFileSelect}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            {selectedImages.length > 0 ? `${selectedImages.length} image(s) selected` : 'Choose Images'}
          </button>
        </div>

        {imageUrls.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {imageUrls.map((url, index) => (
              <img 
                key={index}
                src={url}
                alt={`preview ${index}`}
                className="w-full h-24 object-cover rounded-md shadow-md"
              />
            ))}
          </div>
        )}

        {selectedImages.length > 0 && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Create PDF</h3>
            <button
              onClick={handleCreatePdf}
              disabled={isProcessing}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Creating PDF...' : 'Create PDF'}
            </button>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {pdfUrl && (
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">PDF Created Successfully!</h3>
            <a
              href={pdfUrl}
              download="image-maker-document.pdf"
              className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              Download PDF
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};

export default ImagesToPdf;