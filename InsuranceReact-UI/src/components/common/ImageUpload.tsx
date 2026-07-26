import { useState, useRef } from 'react';
import { Button } from "../ui/button";
import { Upload, X, User, Building } from "lucide-react";

interface ImageUploadProps {
  currentImage?: string;
  onImageChange: (imageUrl: string | null) => void;
  accountType: 'individual' | 'company';
  className?: string;
}

export function ImageUpload({ currentImage, onImageChange, accountType, className = "" }: ImageUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImage || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (JPG, PNG, GIF, WebP)');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        return;
      }

      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      onImageChange(url);
    }
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`flex flex-col items-center space-y-4 ${className}`}>
      <div className="relative">
        <div className="w-32 h-32 rounded-full border-4 border-dashed border-border bg-muted/50 flex items-center justify-center overflow-hidden">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={accountType === 'company' ? 'Company Logo' : 'Profile Picture'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center">
              {accountType === 'company' ? (
                <Building className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              ) : (
                <User className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              )}
              <p className="text-xs text-muted-foreground">
                {accountType === 'company' ? 'Company Logo' : 'Profile Picture'}
              </p>
            </div>
          )}
        </div>
        {previewUrl && (
          <Button
            size="sm"
            variant="destructive"
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
            onClick={handleRemove}
          >
            <X className="w-3 h-3" />
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerFileInput}
          className="flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {previewUrl ? 'Change' : 'Upload'}
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-xs text-muted-foreground text-center">
        Max size: 5MB<br />
        Formats: JPG, PNG, GIF, WebP
      </p>
    </div>
  );
}