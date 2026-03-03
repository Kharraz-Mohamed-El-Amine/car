import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, X, FileImage, File, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number; // in MB
  onFilesChange: (files: File[]) => void;
  className?: string;
  label?: string;
  description?: string;
  previews?: string[]; // For editing existing images
}

interface UploadedFile {
  file: File;
  preview: string;
  status: 'uploading' | 'success' | 'error';
  error?: string;
}

/**
 * Real file upload component with drag & drop support
 * Ready for Laravel API integration
 * 
 * API Endpoint: POST /api/upload
 * This will persist once Laravel backend is connected.
 */
const FileUpload = ({
  accept = 'image/*',
  multiple = false,
  maxSize = 5,
  onFilesChange,
  className,
  label,
  description,
  previews: existingPreviews = [],
}: FileUploadProps) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [previews, setPreviews] = useState<string[]>(existingPreviews);

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return `File exceeds ${maxSize}MB limit`;
    }

    // Check file type
    if (accept !== '*') {
      const acceptedTypes = accept.split(',').map(t => t.trim());
      const isValidType = acceptedTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.replace('/*', ''));
        }
        return file.type === type || file.name.endsWith(type.replace('*', ''));
      });
      if (!isValidType) {
        return 'Invalid file type';
      }
    }

    return null;
  };

  const processFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles: File[] = [];
    const newUploadedFiles: UploadedFile[] = [];

    fileArray.forEach(file => {
      const error = validateFile(file);
      const preview = file.type.startsWith('image/') 
        ? URL.createObjectURL(file) 
        : '';

      if (!error) {
        validFiles.push(file);
        newUploadedFiles.push({
          file,
          preview,
          status: 'success',
        });
      } else {
        newUploadedFiles.push({
          file,
          preview,
          status: 'error',
          error,
        });
      }
    });

    if (multiple) {
      setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
      setPreviews(prev => [...prev, ...newUploadedFiles.filter(f => f.preview).map(f => f.preview)]);
    } else {
      // Cleanup old previews
      uploadedFiles.forEach(f => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });
      setUploadedFiles(newUploadedFiles);
      setPreviews(newUploadedFiles.filter(f => f.preview).map(f => f.preview));
    }

    onFilesChange(validFiles);
  }, [multiple, maxSize, accept, onFilesChange, uploadedFiles]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    const file = uploadedFiles[index];
    if (file?.preview) {
      URL.revokeObjectURL(file.preview);
    }
    
    const newFiles = uploadedFiles.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    
    setUploadedFiles(newFiles);
    setPreviews(newPreviews);
    onFilesChange(newFiles.filter(f => f.status === 'success').map(f => f.file));
  };

  const isImageUpload = accept.includes('image');

  return (
    <div className={cn('space-y-4', className)}>
      {label && (
        <label className="text-sm font-medium text-foreground">{label}</label>
      )}
      
      {/* Drop zone */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 cursor-pointer',
          'flex flex-col items-center justify-center gap-4 text-center',
          'hover:border-primary/50 hover:bg-primary/5',
          isDragging 
            ? 'border-primary bg-primary/10 scale-[1.02]' 
            : 'border-border bg-dark-800/50',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />

        <div className={cn(
          'w-16 h-16 rounded-xl flex items-center justify-center transition-colors',
          isDragging ? 'bg-primary/20' : 'bg-dark-700'
        )}>
          {isImageUpload ? (
            <FileImage className="h-8 w-8 text-primary" />
          ) : (
            <File className="h-8 w-8 text-primary" />
          )}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            {isDragging ? 'Drop files here' : 'Drag & drop files here'}
          </p>
          <p className="text-xs text-muted-foreground">
            {description || `${isImageUpload ? 'PNG, JPG, WEBP' : 'PDF, DOC'} up to ${maxSize}MB${multiple ? ' (multiple allowed)' : ''}`}
          </p>
        </div>

        <Button 
          type="button" 
          variant="outline" 
          size="sm"
          className="pointer-events-none"
        >
          <Upload className="h-4 w-4 mr-2" />
          Browse Files
        </Button>

        {/* API Ready Notice */}
        <p className="text-[10px] text-muted-foreground/60 mt-2">
          Ready for Laravel API integration
        </p>
      </div>

      {/* File previews */}
      {(uploadedFiles.length > 0 || existingPreviews.length > 0) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {previews.map((preview, index) => (
            <div
              key={index}
              className="relative group aspect-square rounded-lg overflow-hidden bg-dark-700 border border-border"
            >
              {preview ? (
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <File className="h-8 w-8 text-muted-foreground" />
                </div>
              )}

              {/* Status indicator */}
              {uploadedFiles[index] && (
                <div className="absolute top-2 left-2">
                  {uploadedFiles[index].status === 'uploading' && (
                    <div className="p-1 rounded-full bg-dark-800/80">
                      <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    </div>
                  )}
                  {uploadedFiles[index].status === 'success' && (
                    <div className="p-1 rounded-full bg-dark-800/80">
                      <CheckCircle className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  {uploadedFiles[index].status === 'error' && (
                    <div className="p-1 rounded-full bg-dark-800/80">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    </div>
                  )}
                </div>
              )}

              {/* Remove button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(index);
                }}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-dark-800/80 text-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
              >
                <X className="h-3 w-3" />
              </button>

              {/* Error message */}
              {uploadedFiles[index]?.error && (
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-destructive/90 text-[10px] text-destructive-foreground">
                  {uploadedFiles[index].error}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
