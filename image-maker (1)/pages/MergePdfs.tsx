import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
import { PDFDocument } from 'pdf-lib';

const MergePdfs: React.FC = () => {
  const [selectedPdfs, setSelectedPdfs] = useState<File[]>([]);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const pdfFiles = files.filter(file => file.type === 'application/pdf');
      if (pdfFiles.length !== files.length) {
          setError('Some selected files were not PDFs and have been ignored.');
      } else {
          setError('');
      }
      setSelectedPdfs(pdfFiles);
      setPdfUrl('');
    }
  };

  const handleMerge = useCallback(async () => {
    if (selectedPdfs.length < 2) {
      setError('Please select at least two PDF files to merge.');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const mergedPdf = await PDFDocument.create();
      
      for (const pdfFile of selectedPdfs) {
        const pdfBytes = await pdfFile.arrayBuffer();
        const pdf = await PDFDocument.load(pdfBytes);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      }

      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

    } catch (err) {
      console.error(err);
      setError('An error occurred while merging the PDFs. Please ensure they are valid PDF files.');
    } finally {
      setIsProcessing(false);
    }
  }, [selectedPdfs]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Merge PDFs">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Upload PDFs</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Select two or more PDF files. They will be merged in the order shown.</p>
          <input
            type="file"
            accept="application/pdf"
            multiple
            onChange={handleFileChange}
            className="hidden"
            ref={fileInputRef}
          />
          <button 
            onClick={triggerFileSelect}
            className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            {selectedPdfs.length > 0 ? `${selectedPdfs.length} PDF(s) selected` : 'Choose PDFs'}
          </button>
        </div>

        {selectedPdfs.length > 0 && (
          <div>
              <h3 className="text-lg font-medium mb-2">Selected Files</h3>
              <ul className="space-y-2">
                  {selectedPdfs.map((file, index) => (
                      <li key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-2 rounded-md">
                          <span className="truncate">{index + 1}. {file.name}</span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">{ (file.size / 1024).toFixed(2) } KB</span>
                      </li>
                  ))}
              </ul>
          </div>
        )}

        {selectedPdfs.length > 1 && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Merge Files</h3>
            <button
              onClick={handleMerge}
              disabled={isProcessing}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Merging...' : `Merge ${selectedPdfs.length} PDFs`}
            </button>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {pdfUrl && (
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">PDFs Merged Successfully!</h3>
            <a
              href={pdfUrl}
              download="merged-document.pdf"
              className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
            >
              Download Merged PDF
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default MergePdfs;