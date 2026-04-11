import { useState, useRef } from 'react';
import { HiCamera, HiX, HiPhotograph } from 'react-icons/hi';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../utils/imageUrl';

export default function ImageUpload({ images, onImagesChange, maxImages = 5 }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    // Check max images
    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`);
      return;
    }

    // Check file sizes (5MB max)
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 5MB)`);
        return;
      }
    }

    setUploading(true);
    
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);

        const res = await api.post('/upload/image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (res.data.success) {
          const newImage = {
            url: res.data.data.url,
            publicId: res.data.data.publicId,
          };
          onImagesChange([...images, newImage]);
          toast.success('Image uploaded!');
        }
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-textBase">
        Recipe Images ({images.length}/{maxImages})
      </label>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((img, index) => (
            <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-borderLight">
              <img
                src={resolveImageUrl(img.url)}
                alt={`Recipe ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => removeImage(index)}
                className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                <HiX className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Button */}
      {images.length < maxImages && (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full h-32 border-2 border-dashed border-borderLight rounded-xl flex flex-col items-center justify-center gap-2 text-textMuted hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <>
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Uploading...</span>
            </>
          ) : (
            <>
              <HiPhotograph className="w-8 h-8" />
              <span className="text-sm">Click to upload image</span>
              <span className="text-xs text-textDim">JPG, PNG, WebP (max 5MB)</span>
            </>
          )}
        </button>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        multiple={maxImages > 1}
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
