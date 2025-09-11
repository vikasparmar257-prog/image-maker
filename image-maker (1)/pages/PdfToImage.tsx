import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';

declare const pdfjsLib: any;

interface ConvertedImage {
    name: string;
    url: string;
}

const PdfToImage: React.FC = () => {
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [convertedImages, setConvertedImages] = useState<ConvertedImage[]>([]);
  const [error, setError] = useState<string>('');
  const [imageType, setImageType] = useState<'jpeg' | 'png'>('jpeg');
  const [scale, setScale] = useState<number>(2); // 2x resolution
  const [progress, setProgress] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for the generated image URLs
    return () => {
      convertedImages.forEach(image => {
        if (image.url.startsWith('blob:')) { // Data URLs don't need revoking
          URL.revokeObjectURL(image.url);
        }
      });
    };
  }, [convertedImages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
       if (file.type !== 'application/pdf') {
        setError('Please select a valid PDF file.');
        return;
      }
      setSelectedPdf(file);
      setConvertedImages([]);
      setError('');
    }
  };

  const handleConvert = useCallback(async () => {
    if (!selectedPdf) {
      setError('Please select a PDF file first.');
      return;
    }

    setIsProcessing(true);
    setError('');
    setConvertedImages([]);
    setProgress('Loading PDF...');

    try {
      const existingPdfBytes = await selectedPdf.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: existingPdfBytes }).promise;
      const numPages = pdfDoc.numPages;
      const images: ConvertedImage[] = [];

      for (let i = 1; i <= numPages; i++) {
        setProgress(`Converting page ${i} of ${numPages}...`);
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale });
        
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        
        await page.render({ canvasContext: context, viewport: viewport }).promise;

        const dataUrl = canvas.toDataURL(`image/${imageType}`);
        images.push({
            name: `${selectedPdf.name.replace('.pdf', '')}-page-${i}.${imageType}`,
            url: dataUrl
        });
      }
      setConvertedImages(images);

    } catch (err) {
      console.error(err);
      setError('An error occurred during conversion. The PDF may be invalid.');
    } finally {
      setIsProcessing(false);
      setProgress('');
    }
  }, [selectedPdf, imageType, scale]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="PDF to Image Converter">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload PDF</h3>
          <input type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" ref={fileInputRef} />
          <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
            {selectedPdf ? `Selected: ${selectedPdf.name}` : 'Choose a PDF'}
          </button>
        </div>

        {selectedPdf && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Set Conversion Options</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Image Format</label>
                    <select value={imageType} onChange={e => setImageType(e.target.value as 'jpeg' | 'png')} className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border rounded-md p-2">
                        <option value="jpeg">JPEG</option>
                        <option value="png">PNG</option>
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium">Resolution ({scale}x)</label>
                    <input type="range" min="1" max="5" step="0.5" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full mt-2" />
                </div>
            </div>
          </div>
        )}

        {selectedPdf && (
          <div>
            <h3 className="text-lg font-medium mb-2">3. Convert to Images</h3>
            <button
              onClick={handleConvert}
              disabled={isProcessing}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Converting...' : 'Convert to Images'}
            </button>
          </div>
        )}
        
        {isProcessing && <p className="text-center text-indigo-600 dark:text-indigo-400 font-semibold">{progress}</p>}
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {convertedImages.length > 0 && (
            <div className="space-y-4 pt-4 border-t">
                <h3 className="text-xl font-bold text-center">Results</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {convertedImages.map((img, index) => (
                        <div key={index} className="border rounded-lg p-4 text-center bg-white dark:bg-gray-800 shadow-md">
                            <img src={img.url} alt={`Preview of ${img.name}`} className="max-w-full h-32 mx-auto object-contain mb-2 rounded"/>
                            <p className="text-sm font-medium truncate" title={img.name}>{img.name}</p>
                            <a
                                href={img.url}
                                download={img.name}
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
export default PdfToImage;