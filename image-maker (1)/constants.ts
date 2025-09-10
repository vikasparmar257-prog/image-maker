
import type { Tool } from './types';

export const toolList: { imageTools: Tool[], pdfTools: Tool[] } = {
  imageTools: [
    { name: 'Passport Photo Maker', icon: '📷', path: '/passport-photo' },
    { name: 'Background Remover', icon: '🪄', path: '/background-remover' },
    { name: 'Reduce Image Size in KB', icon: '💾', path: '/reduce-size' },
    { name: 'Resize Image Pixel', icon: '📏', path: '/resize-image-pixel' },
    { name: 'Generate Signature', icon: '✍️', path: '/generate-signature' },
    { name: 'Increase Image Size in KB', icon: '📈', path: '/increase-size' },
    { name: 'Watermark Images', icon: '💧', path: '/watermark-image' },
    { name: 'Resize Signature', icon: '✍️', path: '/resize-signature' },
    { name: 'Rotate Image', icon: '🔄', path: '/rotate-image' },
    { name: 'Flip Image', icon: '↔️', path: '/flip-image' },
    { name: 'Pi7 Bulk Image Resizer', icon: '📦', path: '/bulk-resizer' },
    { name: 'Resize Image to 6cm x 2cm', icon: '📐', path: '/resize-6x2' },
    { name: 'Resize Image in Centimeter', icon: '📏', path: '/resize-cm' },
    { name: 'Resize Image in Millimeter', icon: '📏', path: '/resize-mm' },
    { name: 'Resize Image in Inches', icon: '📏', path: '/resize-in' },
    { name: 'Add Name & DOB on Photo', icon: '🏷️', path: '/add-name-dob' },
    { name: 'Convert DPI (200, 300, 600)', icon: '🔍', path: '/convert-dpi' },
    { name: 'Check Image DPI', icon: '❓', path: '/check-dpi' },
    { name: 'Resize Image (3.5cm x 4.5cm)', icon: '🖼️', path: '/resize-3.5x4.5' },
    { name: 'Resize Signature (50mm x 20mm)', icon: '✍️', path: '/resize-50x20' },
    { name: 'Resize for Instagram (No Crop)', icon: '📸', path: '/instagram-resize' },
    { name: 'Resize for WhatsApp DP', icon: '💬', path: '/whatsapp-dp' },
  ],
  pdfTools: [
    { name: 'PDF Maker', icon: '📄', path: '/pdf-maker' },
    { name: 'PDF Compressor', icon: '🗜️', path: '/pdf-compressor' },
    { name: 'PDF to Image Converter', icon: '🖼️', path: '/pdf-to-image' },
    { name: 'Merge PDFs', icon: '➕', path: '/merge-pdfs' },
    { name: 'Split PDF', icon: '✂️', path: '/split-pdf' },
    { name: 'Add Watermark to PDF', icon: '💧', path: '/watermark-pdf' },
  ]
};