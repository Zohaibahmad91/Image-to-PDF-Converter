
import React, { useRef, useCallback } from 'react';
import { UploadedImage } from '../types';

interface ImagePreviewGridProps {
  images: UploadedImage[];
  setImages: React.Dispatch<React.SetStateAction<UploadedImage[]>>;
}

const ImagePreviewGrid: React.FC<ImagePreviewGridProps> = ({ images, setImages }) => {
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    dragOverItem.current = index;
    const listCopy = [...images];
    const dragItemContent = listCopy[dragItem.current!];
    listCopy.splice(dragItem.current!, 1);
    listCopy.splice(dragOverItem.current!, 0, dragItemContent);
    dragItem.current = dragOverItem.current;
    dragOverItem.current = null;
    setImages(listCopy);
  };

  const handleDragEnd = () => {
    dragItem.current = null;
    dragOverItem.current = null;
  };
  
  const removeImage = (id: string) => {
    const imageToRemove = images.find(img => img.id === id);
    if(imageToRemove) {
        URL.revokeObjectURL(imageToRemove.previewUrl);
    }
    setImages(prevImages => prevImages.filter(image => image.id !== id));
  };
  
  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold mb-4 text-center">Your Images ({images.length})</h2>
      <p className="text-center text-gray-400 mb-6">Drag and drop to reorder the images.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="relative group aspect-square bg-gray-800 rounded-lg overflow-hidden shadow-lg transition-transform duration-200"
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => e.preventDefault()}
          >
            <img src={image.previewUrl} alt={image.file.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
              <span className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-lg font-bold w-8 h-8 flex items-center justify-center rounded-full">
                {index + 1}
              </span>
              <button
                onClick={() => removeImage(image.id)}
                className="absolute top-2 right-2 bg-red-600 hover:bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remove image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImagePreviewGrid;
