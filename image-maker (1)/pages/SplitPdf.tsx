import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
import { PDFDocument } from 'pdf-lib';

const SplitPdf: React.FC = () => {
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pageRange, setPageRange] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup for the generated PDF URL
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== 'application/pdf') {
        setError('Please select a valid PDF file.');
        return;
      }
      setSelectedPdf(file);
      setPdfUrl('');
      setError('');
      setPageRange('');
      // Get page count
      try {
        const pdfBytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(pdfBytes);
        setPageCount(pdf.getPageCount());
      } catch (err) {
        setError('Could not read the PDF file to get page count.');
        setPageCount(0);
      }
    }
  };
  
  const parsePageRange = (rangeStr: string, max: number): number[] => {
    const indices = new Set<number>();
    const parts = rangeStr.split(',');
    for (const part of parts) {
      const trimmedPart = part.trim();
      if (trimmedPart.includes('-')) {
        const [start, end] = trimmedPart.split('-').map(s => parseInt(s.trim(), 10));
        if (!isNaN(start) && !isNaN(end) && start <= end) {
          for (let i = start; i <= end; i++) {
            if (i > 0 && i <= max) indices.add(i - 1); // convert to 0-based index
          }
        }
      } else {
        const pageNum = parseInt(trimmedPart, 10);
        if (!isNaN(pageNum) && pageNum > 0 && pageNum <= max) {
          indices.add(pageNum - 1); // convert to 0-based index
        }
      }
    }
    return Array.from(indices).sort((a,b) => a - b);
  }

  const handleSplit = useCallback(async () => {
    if (!selectedPdf) {
      setError('Please select a PDF file first.');
      return;
    }
    const pageIndices = parsePageRange(pageRange, pageCount);
    if (pageIndices.length === 0) {
        setError('Please enter a valid page range.');
        return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const existingPdfBytes = await selectedPdf.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const newPdfDoc = await PDFDocument.create();

      const copiedPages = await newPdfDoc.copyPages(pdfDoc, pageIndices);
      copiedPages.forEach(page => newPdfDoc.addPage(page));

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

    } catch (err) {
      console.error(err);
      setError('An error occurred while splitting the PDF.');
    } finally {
      setIsProcessing(false);
    }
  }, [selectedPdf, pageRange, pageCount]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Split PDF">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload PDF</h3>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="hidden"
            ref={fileInputRef}
          />
          <button 
            onClick={triggerFileSelect}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            {selectedPdf ? `Selected: ${selectedPdf.name}` : 'Choose a PDF'}
          </button>
        </div>

        {selectedPdf && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Enter Page Range</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              Total Pages: <span className="font-bold">{pageCount}</span>. 
              Enter pages to extract (e.g., "1-3, 5, 8-10").
            </p>
            <input 
                type="text"
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                placeholder="e.g., 1-3, 5, 8-10"
                className="mt-1 block w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        )}

        {selectedPdf && pageRange && (
          <div>
            <h3 className="text-lg font-medium mb-2">3. Split File</h3>
            <button
              onClick={handleSplit}
              disabled={isProcessing}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Splitting...' : 'Split PDF'}
            </button>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {pdfUrl && (
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">PDF Split Successfully!</h3>
            <a
              href={pdfUrl}
              download="split-document.pdf"
              className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              Download Split PDF
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default SplitPdf;