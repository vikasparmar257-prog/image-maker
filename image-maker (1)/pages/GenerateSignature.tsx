import React, { useState, useRef, useEffect, useCallback } from 'react';
import ToolLayout from '../components/ToolLayout';

const GenerateSignature: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(2);
  const [signatureDataUrl, setSignatureDataUrl] = useState('');

  const getContext = useCallback(() => canvasRef.current?.getContext('2d'), []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = getContext();
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setSignatureDataUrl('');
    }
  }, [getContext]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Set canvas size based on its container to make it responsive
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      clearCanvas();
    }
  }, [clearCanvas]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) { // Touch event
        return {
            x: e.touches[0].clientX - rect.left,
            y: e.touches[0].clientY - rect.top
        };
    }
    // Mouse event
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const ctx = getContext();
    if (ctx) {
      const { x, y } = getCoords(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      setIsDrawing(true);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = getContext();
    if (ctx) {
      const { x, y } = getCoords(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    const ctx = getContext();
    if (ctx) {
      ctx.closePath();
      setIsDrawing(false);
      const dataUrl = canvasRef.current?.toDataURL('image/png') || '';
      setSignatureDataUrl(dataUrl);
    }
  };

  return (
    <ToolLayout title="Generate Signature">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Draw Your Signature</h3>
          <div className="w-full h-64 bg-white border-2 border-dashed border-gray-300 rounded-lg touch-none">
            <canvas
              ref={canvasRef}
              className="w-full h-full"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>
        </div>

        <div>
            <h3 className="text-lg font-medium mb-2">2. Customize</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium">Pen Color</label>
                    <div className="flex items-center space-x-2 mt-1">
                        <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} className="h-10 w-16 p-1 border rounded-md" />
                        <button onClick={() => setPenColor('#000000')} className="w-8 h-8 rounded-full bg-black border-2 border-gray-300 focus:ring-2 focus:ring-teal-500"></button>
                        <button onClick={() => setPenColor('#0000FF')} className="w-8 h-8 rounded-full bg-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-teal-500"></button>
                        <button onClick={() => setPenColor('#FF0000')} className="w-8 h-8 rounded-full bg-red-600 border-2 border-gray-300 focus:ring-2 focus:ring-teal-500"></button>
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium">Pen Width ({penWidth}px)</label>
                    <input type="range" min="1" max="10" value={penWidth} onChange={e => setPenWidth(Number(e.target.value))} className="w-full mt-2"/>
                </div>
            </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">3. Download</h3>
          <div className="flex space-x-4">
            <button
              onClick={clearCanvas}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition"
            >
              Clear
            </button>
            <a
              href={signatureDataUrl}
              download="signature.png"
              className={`w-full text-center font-bold py-3 px-4 rounded-lg transition ${!signatureDataUrl || signatureDataUrl.length < 100 ? 'bg-gray-400 cursor-not-allowed' : 'bg-teal-500 hover:bg-teal-600 text-white'}`}
              onClick={(e) => !signatureDataUrl && e.preventDefault()}
            >
              Download Signature
            </a>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};

export default GenerateSignature;
