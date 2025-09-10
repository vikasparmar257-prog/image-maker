import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import HomeScreen from './pages/HomeScreen';
import ResizeImagePixel from './pages/ResizeImagePixel';
import ImagesToPdf from './pages/ImagesToPdf';
import ComingSoon from './pages/ComingSoon';
import { toolList } from './constants';
import ReduceImageSize from './pages/ReduceImageSize';
import RotateImage from './pages/RotateImage';
import WatermarkImage from './pages/WatermarkImage';
import MergePdfs from './pages/MergePdfs';
import SplitPdf from './pages/SplitPdf';
import PassportPhotoMaker from './pages/PassportPhotoMaker';
import GenerateSignature from './pages/GenerateSignature';
import IncreaseImageSize from './pages/IncreaseImageSize';
import ResizeSignature from './pages/ResizeSignature';
import FlipImage from './pages/FlipImage';
import BulkImageResizer from './pages/BulkImageResizer';
import ResizeImageTo6x2 from './pages/ResizeImageTo6x2';
import ResizeImageCm from './pages/ResizeImageCm';
import ResizeImageMm from './pages/ResizeImageMm';
import ResizeImageIn from './pages/ResizeImageIn';
import AddNameDob from './pages/AddNameDob';
import ConvertDpi from './pages/ConvertDpi';
import CheckDpi from './pages/CheckDpi';
import Resize35x45 from './pages/Resize35x45';
import Resize50x20 from './pages/Resize50x20';
import InstagramResize from './pages/InstagramResize';
import WhatsappDpResize from './pages/WhatsappDpResize';
import PdfCompressor from './pages/PdfCompressor';
import PdfToImage from './pages/PdfToImage';
import WatermarkPdf from './pages/WatermarkPdf';
import IntroScreen from './components/IntroScreen';
import BackgroundRemover from './pages/BackgroundRemover';

const implementedTools: Record<string, React.ReactElement> = {
    '/resize-image-pixel': <ResizeImagePixel />,
    '/pdf-maker': <ImagesToPdf />,
    '/reduce-size': <ReduceImageSize />,
    '/rotate-image': <RotateImage />,
    '/watermark-image': <WatermarkImage />,
    '/merge-pdfs': <MergePdfs />,
    '/split-pdf': <SplitPdf />,
    '/passport-photo': <PassportPhotoMaker />,
    '/background-remover': <BackgroundRemover />,
    '/generate-signature': <GenerateSignature />,
    '/increase-size': <IncreaseImageSize />,
    '/resize-signature': <ResizeSignature />,
    '/flip-image': <FlipImage />,
    '/bulk-resizer': <BulkImageResizer />,
    '/resize-6x2': <ResizeImageTo6x2 />,
    '/resize-cm': <ResizeImageCm />,
    '/resize-mm': <ResizeImageMm />,
    '/resize-in': <ResizeImageIn />,
    '/add-name-dob': <AddNameDob />,
    '/convert-dpi': <ConvertDpi />,
    '/check-dpi': <CheckDpi />,
    '/resize-3.5x4.5': <Resize35x45 />,
    '/resize-50x20': <Resize50x20 />,
    '/instagram-resize': <InstagramResize />,
    '/whatsapp-dp': <WhatsappDpResize />,
    '/pdf-compressor': <PdfCompressor />,
    '/pdf-to-image': <PdfToImage />,
    '/watermark-pdf': <WatermarkPdf />,
};

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('introShown') !== 'true') {
      setShowIntro(true);
    }
  }, []);

  const handleIntroFinish = () => {
    setShowIntro(false);
    sessionStorage.setItem('introShown', 'true');
  };

  return (
    <>
      {showIntro && <IntroScreen onFinish={handleIntroFinish} />}
      <HashRouter>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          
          {/* Implemented Routes */}
          {Object.entries(implementedTools).map(([path, element]) => (
              <Route key={path} path={path} element={element} />
          ))}

          {/* Generate ComingSoon routes for the rest */}
          {toolList.imageTools.concat(toolList.pdfTools)
            .filter(tool => !implementedTools.hasOwnProperty(tool.path))
            .map(tool => (
              <Route key={tool.path} path={tool.path} element={<ComingSoon toolName={tool.name} />} />
          ))}
        </Routes>
      </HashRouter>
    </>
  );
};

export default App;