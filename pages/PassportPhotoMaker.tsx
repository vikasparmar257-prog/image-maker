import React, { useState, useRef, useCallback, useEffect } from 'react';
import ToolLayout from '../components/ToolLayout';
import { GoogleGenAI, Modality } from '@google/genai';

const PassportPhotoMaker: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
  const [processedImageUrl, setProcessedImageUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    // Cleanup for original image URL
    return () => {
      if (originalImageUrl) URL.revokeObjectURL(originalImageUrl);
    };
  }, [originalImageUrl]);

  const cleanup = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleFileChange = (file: File) => {
    cleanup();
    setOriginalImage(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setProcessedImageUrl('');
    setError('');
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileChange(file);
    }
  };

  const startCamera = async () => {
    try {
      cleanup(); // cleanup previous stream
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('Could not access camera. Please grant permission.');
      console.error(err);
    }
  };

  const takePicture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
      canvas.toBlob(blob => {
        if (blob) {
          const file = new File([blob], "webcam-photo.png", { type: "image/png" });
          handleFileChange(file);
        }
      }, 'image/png');
      cleanup();
    }
  };

  const fileToGenerativePart = async (file: File) => {
    const base64encodedData = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return {
      inlineData: {
        data: base64encodedData,
        mimeType: file.type,
      },
    };
  };

  const generatePhoto = async () => {
    if (!originalImage) {
      setError('Please upload or take a photo first.');
      return;
    }

    setIsProcessing(true);
    setError('');
    setProcessedImageUrl('');
    setStatus('Initializing AI...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      setStatus('Uploading image to model...');
      const imagePart = await fileToGenerativePart(originalImage);
      
      const prompt = `Convert this image into a standard passport photo with a plain off-white background. The person should be centered, looking directly at the camera with a neutral expression. The final image should be cropped to a 35mm x 45mm aspect ratio.`;
      
      setStatus('Generating passport photo...');
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [imagePart, { text: prompt }],
        },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      setStatus('Processing response...');
      const imageOutputPart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
      
      if (imageOutputPart?.inlineData) {
        const base64ImageBytes = imageOutputPart.inlineData.data;
        const mimeType = imageOutputPart.inlineData.mimeType;
        const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
        setProcessedImageUrl(imageUrl);
      } else {
          const textResponse = response.text?.trim();
          setError(`AI could not generate an image. Reason: ${textResponse || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while generating the photo. Please try again.');
    } finally {
      setIsProcessing(false);
      setStatus('');
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <ToolLayout title="Passport Photo Maker">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">1. Provide an Image</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="file" accept="image/*" onChange={onFileChange} className="hidden" ref={fileInputRef} />
            <button onClick={triggerFileSelect} className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition">
              Upload an Image
            </button>
            <button onClick={startCamera} className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg transition">
              Use Camera
            </button>
          </div>
        </div>

        {stream && (
            <div className="text-center">
                <video ref={videoRef} autoPlay playsInline className="w-full max-w-sm mx-auto rounded-lg shadow-md"></video>
                <button onClick={takePicture} className="mt-4 bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition">
                    Take Picture
                </button>
            </div>
        )}

        {originalImage && !stream && (
          <div>
            <h3 className="text-lg font-medium mb-2">2. Generate Photo</h3>
            <button
              onClick={generatePhoto}
              disabled={isProcessing}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Generating...' : 'Create Passport Photo'}
            </button>
          </div>
        )}

        {isProcessing && <p className="text-center text-indigo-600 dark:text-indigo-400 font-semibold">{status}</p>}
        {error && <p className="text-red-500 text-center">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {originalImageUrl && !stream && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Original</h4>
              <img src={originalImageUrl} alt="Original" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
            </div>
          )}
          {processedImageUrl && (
            <div className="text-center">
              <h4 className="font-semibold mb-2">Passport Photo</h4>
              <img src={processedImageUrl} alt="Processed" className="max-w-full h-auto mx-auto rounded-md shadow-md" />
              <a
                href={processedImageUrl}
                download="passport-photo.png"
                className="mt-4 inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-6 rounded-lg transition"
              >
                Download Photo
              </a>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};

export default PassportPhotoMaker;