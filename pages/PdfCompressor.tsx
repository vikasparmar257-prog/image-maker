import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
import { PDFDocument } from 'pdf-lib';

declare const pdfjsLib: any;

const PdfCompressor: React.FC = () => {
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [quality, setQuality] = useState<number>(0.7); // 0.7 = 70% quality
  const [progress, setProgress] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for the generated PDF URL
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        setError('Please select a valid PDF file.');
        return;
      }
      setSelectedPdf(file);
      setPdfUrl('');
      setError('');
    }
  };

  const handleCompress = useCallback(async () => {
    if (!selectedPdf) {
      setError('Please select a PDF file first.');
      return;
    }

    setIsProcessing(true);
    setError('');
    setPdfUrl('');
    setProgress('Loading PDF...');

    try {
      const existingPdfBytes = await selectedPdf.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: existingPdfBytes }).promise;
      const numPages = pdfDoc.numPages;

      const newPdfDoc = await PDFDocument.create();

      for (let i = 1; i <= numPages; i++) {
        setProgress(`Processing page ${i} of ${numPages}...`);
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 }); // Use a decent scale for quality
        
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        
        await page.render({ canvasContext: context, viewport: viewport }).promise;

        const jpgDataUrl = canvas.toDataURL('image/jpeg', quality);
        const jpgBytes = await fetch(jpgDataUrl).then(res => res.arrayBuffer());
        const jpgImage = await newPdfDoc.embedJpg(jpgBytes);
        
        const newPage = newPdfDoc.addPage([jpgImage.width, jpgImage.height]);
        newPage.drawImage(jpgImage, {
            x: 0,
            y: 0,
            width: jpgImage.width,
            height: jpgImage.height,
        });
      }
      
      setProgress('Saving new PDF...');
      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

    } catch (err) {
      console.error(err);
      setError('An error occurred while compressing the PDF. It may be corrupted or in an unsupported format.');
    } finally {
      setIsProcessing(false);
      setProgress('');
    }
  }, [selectedPdf, quality]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="PDF Compressor">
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
            <h3 className="text-lg font-medium mb-2">2. Set Compression Level</h3>
             <label className="block text-sm font-medium">Image Quality ({(quality*100).toFixed(0)}%)</label>
             <input type="range" min="0.1" max="1" step="0.05" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full" />
             <p className="text-xs text-gray-500 dark:text-gray-400">Lower quality means a smaller file size.</p>
          </div>
        )}

        {selectedPdf && (
          <div>
            <h3 className="text-lg font-medium mb-2">3. Compress File</h3>
            <button
              onClick={handleCompress}
              disabled={isProcessing}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Compressing...' : 'Compress PDF'}
            </button>
          </div>
        )}
        
        {isProcessing && <p className="text-center text-indigo-600 dark:text-indigo-400 font-semibold">{progress}</p>}
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {pdfUrl && (
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">PDF Compressed Successfully!</h3>
            <a
              href={pdfUrl}
              download={`compressed-${selectedPdf?.name}`}
              className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              Download Compressed PDF
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default PdfCompressor;