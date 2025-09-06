
import React, { useState, useCallback } from 'react';
import { UploadedImage } from './types';
import Header from './components/Header';
import Dropzone from './components/Dropzone';
import ImagePreviewGrid from './components/ImagePreviewGrid';
import Spinner from './components/Spinner';

// Declare jsPDF from the global scope (loaded via CDN)
declare const jspdf: any;

const App: React.FC = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'legal'>('a4');

  const handleFilesAdded = useCallback((files: FileList) => {
    setError(null);
    const newImages: UploadedImage[] = [];
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        newImages.push({
          id: `${file.name}-${Date.now()}`,
          file,
          previewUrl: URL.createObjectURL(file),
        });
      }
    });
    setImages(prev => [...prev, ...newImages]);
  }, []);

  const handleConvertToPdf = useCallback(async () => {
    if (images.length === 0) {
      setError('Please upload at least one image.');
      return;
    }
    setIsConverting(true);
    setError(null);

    try {
      const { jsPDF } = jspdf;
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'px',
        format: pageSize,
        putOnlyUsedFonts: true,
        floatPrecision: 16
      });

      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const img = new Image();
        img.src = image.previewUrl;
        
        await new Promise(resolve => {
            img.onload = resolve;
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        
        const margin = 40; // 40px margin
        const usableWidth = pageWidth - margin * 2;
        const usableHeight = pageHeight - margin * 2;

        const imgWidth = img.width;
        const imgHeight = img.height;
        const aspectRatio = imgWidth / imgHeight;

        let finalWidth = usableWidth;
        let finalHeight = finalWidth / aspectRatio;

        if (finalHeight > usableHeight) {
          finalHeight = usableHeight;
          finalWidth = finalHeight * aspectRatio;
        }
        
        const x = (pageWidth - finalWidth) / 2;
        const y = (pageHeight - finalHeight) / 2;
        
        if (i > 0) {
          doc.addPage();
        }
        
        doc.addImage(img, image.file.type.split('/')[1].toUpperCase(), x, y, finalWidth, finalHeight);
      }
      doc.save('converted-images.pdf');
    } catch (e) {
      console.error(e);
      setError('An error occurred while generating the PDF. Please try again.');
    } finally {
      setIsConverting(false);
    }
  }, [images, pageSize]);

  const clearImages = () => {
    images.forEach(image => URL.revokeObjectURL(image.previewUrl));
    setImages([]);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center">
        <div className="w-full max-w-4xl">
          <Dropzone onFilesAdded={handleFilesAdded} />
          
          {error && <div className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</div>}

          {images.length > 0 && (
            <>
              <ImagePreviewGrid images={images} setImages={setImages} />
              
              <div className="mt-8 flex justify-center items-center gap-3">
                <label htmlFor="page-size" className="font-semibold text-gray-300">Page Size:</label>
                <select
                  id="page-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter' | 'legal')}
                  disabled={isConverting}
                  className="bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50"
                  aria-label="Select PDF page size"
                >
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                  <option value="legal">Legal</option>
                </select>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
                <button
                  onClick={handleConvertToPdf}
                  disabled={isConverting}
                  className="w-full sm:w-auto flex items-center justify-center px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {isConverting ? (
                    <>
                      <Spinner />
                      <span>Converting...</span>
                    </>
                  ) : (
                    'Convert to PDF & Download'
                  )}
                </button>
                <button
                  onClick={clearImages}
                  disabled={isConverting}
                  className="w-full sm:w-auto px-8 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 disabled:bg-gray-800 transition-colors duration-200"
                >
                  Clear All
                </button>
              </div>
            </>
          )}
        </div>
      </main>
      <footer className="text-center py-4 text-gray-500">
        <p>Built with React, TypeScript, and Tailwind CSS.</p>
      </footer>
    </div>
  );
};

export default App;
