import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

const WatermarkPdf: React.FC = () => {
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [watermarkText, setWatermarkText] = useState<string>('CONFIDENTIAL');
  const [textColor, setTextColor] = useState<string>('#ff0000');
  const [opacity, setOpacity] = useState<number>(0.5);
  const [fontSize, setFontSize] = useState<number>(72);
  const [position, setPosition] = useState<string>('center');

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
  
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255
    } : { r: 0, g: 0, b: 0 };
  }

  const handleWatermark = useCallback(async () => {
    if (!selectedPdf) {
      setError('Please select a PDF file first.');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const existingPdfBytes = await selectedPdf.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pages = pdfDoc.getPages();
      const { r, g, b } = hexToRgb(textColor);
      
      for (const page of pages) {
          const { width, height } = page.getSize();
          const textWidth = helveticaFont.widthOfTextAtSize(watermarkText, fontSize);
          
          let x = 0, y = 0;
          const margin = 50;

          switch(position) {
              case 'center':
                  x = (width - textWidth) / 2;
                  y = height / 2;
                  break;
              case 'topLeft':
                  x = margin;
                  y = height - fontSize - margin;
                  break;
              // Add other positions as needed...
              default:
                  x = (width - textWidth) / 2;
                  y = height / 2;
          }
          
          page.drawText(watermarkText, {
              x,
              y,
              font: helveticaFont,
              size: fontSize,
              color: rgb(r, g, b),
              opacity: opacity,
          });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

    } catch (err) {
      console.error(err);
      setError('An error occurred. The PDF may be encrypted or corrupted.');
    } finally {
      setIsProcessing(false);
    }
  }, [selectedPdf, watermarkText, textColor, opacity, fontSize, position]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Add Watermark to PDF">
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
            </div>
          </div>
        )}
        
        {selectedPdf && (
             <div>
                <h3 className="text-lg font-medium mb-2">3. Apply Watermark</h3>
                <button
                onClick={handleWatermark}
                disabled={isProcessing}
                className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                {isProcessing ? 'Watermarking...' : 'Add Watermark'}
                </button>
          </div>
        )}
        
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {pdfUrl && (
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">PDF Watermarked Successfully!</h3>
            <a href={pdfUrl} download={`watermarked-${selectedPdf?.name}`} className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
              Download Watermarked PDF
            </a>
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
export default WatermarkPdf;