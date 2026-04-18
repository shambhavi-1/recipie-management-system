import { useState, useRef } from 'react';
import { HiPhoto, HiXMark } from 'react-icons/hi2';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../utils/imageUrl';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageUpload({ images, onImagesChange, maxImages = 5 }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`);
      return;
    }

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 5MB)`);
        return;
      }
    }

    setUploading(true);
    
    try {
      const updatedImages = [...images];
      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);

        const res = await api.post('/upload/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (res.data.success) {
          updatedImages.push({
            url: res.data.data.url,
            publicId: res.data.data.publicId,
          });
          toast.success('Gallery updated!');
        }
      }
      onImagesChange(updatedImages);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-saffron mb-2">Visual Gallery</h4>
            <p className="text-2xl font-serif font-bold italic text-brand-charcoal leading-none">The Presentation</p>
        </div>
        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">
            {images.length} / {maxImages} Frames
        </span>
      </div>

      {/* Image Preview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <AnimatePresence>
            {images.map((img, index) => (
                <motion.div 
                    key={img.publicId || index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="relative aspect-square rounded-3xl overflow-hidden border-2 border-brand-cream-dark shadow-sm group"
                >
                    <img
                        src={resolveImageUrl(img.url)}
                        alt={`Recipe ${index + 1}`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-brand-charcoal/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <button
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 w-8 h-8 bg-white/90 backdrop-blur-md text-red-500 rounded-full flex items-center justify-center hover:bg-brand-charcoal hover:text-white transition-all shadow-lg"
                    >
                        <HiXMark className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-brand-charcoal text-white text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                        Frame {index + 1}
                    </div>
                </motion.div>
            ))}
        </AnimatePresence>

        {/* Upload Button */}
        {images.length < maxImages && (
            <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className={`relative aspect-square rounded-3xl border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center gap-4 ${
                    uploading 
                    ? 'border-brand-saffron bg-brand-saffron/5' 
                    : 'border-brand-cream-dark text-gray-300 hover:border-brand-saffron hover:text-brand-saffron hover:bg-brand-cream'
                }`}
            >
                {uploading ? (
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-brand-saffron border-t-transparent rounded-full animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-brand-saffron">Uploading...</span>
                    </div>
                ) : (
                    <>
                        <div className="w-16 h-16 rounded-full bg-brand-cream flex items-center justify-center">
                            <HiPhoto className="w-8 h-8" />
                        </div>
                        <div className="text-center">
                            <span className="text-[10px] font-bold uppercase tracking-widest block mb-1">Add Frame</span>
                            <span className="text-[8px] text-gray-300 uppercase tracking-widest">Max 5MB</span>
                        </div>
                    </>
                )}
            </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={maxImages > 1}
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
