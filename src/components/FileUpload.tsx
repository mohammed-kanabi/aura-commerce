import { useCallback, useState } from 'react';
import { Upload, X, Image } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  preview?: string | null;
  accept?: string;
}

export function FileUpload({ onFileSelect, preview, accept = 'image/*' }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(preview || null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLocalPreview(reader.result as string);
      onFileSelect(file);
    };
    reader.readAsDataURL(file);
  }, [onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const clear = () => {
    setLocalPreview(null);
    onFileSelect(null);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-2xl transition-colors ${
        dragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
      } ${localPreview ? 'p-2' : 'p-8'}`}
    >
      {localPreview ? (
        <div className="relative">
          <img src={localPreview} alt="Preview" className="w-full h-40 object-cover rounded-xl" />
          <button
            onClick={clear}
            className="absolute top-2 right-2 p-1 rounded-full bg-destructive text-destructive-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center cursor-pointer gap-2">
          <div className="p-3 rounded-full bg-secondary">
            <Upload className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">Drop image here or click to upload</p>
          <p className="text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
          <input
            type="file"
            className="hidden"
            accept={accept}
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>
      )}
    </div>
  );
}
