import React, { useRef, useState } from 'react';
import type { ImageFile } from '../types';
import { UploadIcon } from './icons';

interface ImageUploaderProps {
  onImageUpload: (imageFile: ImageFile) => void;
  title: string;
  subtitle: string;
  disabled?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageUpload,
  title,
  subtitle,
  disabled = false,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        onImageUpload({ file, previewUrl: URL.createObjectURL(file) });
      } else {
        alert('Please upload a valid image file (JPG, PNG, WEBP).');
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      className={`relative p-8 border-2 border-dashed rounded-lg text-center transition-colors duration-300 ${
        disabled
          ? 'bg-gray-800 border-gray-700 cursor-not-allowed text-gray-600'
          : dragActive
          ? 'bg-gray-700 border-purple-500'
          : 'bg-gray-800/50 border-gray-600 hover:border-purple-500'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        disabled={disabled}
      />
      <div className="flex flex-col items-center">
        <UploadIcon className={`w-12 h-12 mb-4 ${disabled ? 'text-gray-600' : 'text-gray-400'}`} />
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className={`text-sm ${disabled ? 'text-gray-600' : 'text-gray-400'}`}>{subtitle}</p>
        <button
          onClick={onButtonClick}
          disabled={disabled}
          className="mt-4 px-6 py-2 bg-purple-600 text-white font-semibold rounded-md hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          Choose File
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;
