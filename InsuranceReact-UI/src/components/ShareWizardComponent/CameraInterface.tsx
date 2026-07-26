import { useState, useRef } from 'react';
import { X, Camera, RotateCw, Download, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { toast } from 'sonner@2.0.3';

interface CameraInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CameraInterface({ isOpen, onClose }: CameraInterfaceProps) {
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // TODO: Integrate with device camera
  // Expected API: navigator.mediaDevices.getUserMedia()
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      }
      toast.success('Camera started');
    } catch (error) {
      toast.error('Unable to access camera. Please check permissions.');
      console.error('[Camera] Access denied:', error);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    }
  };

  // TODO: Capture photo and upload to cloud storage
  // Expected API: POST /api/survey/:surveyId/photo-capture
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const photoDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedPhoto(photoDataUrl);
        stopCamera();
        toast.success('Photo captured!');
        
        // TODO: Upload to cloud storage
        console.log('[Camera] Photo captured, ready for upload');
      }
    }
  };

  // TODO: Save photo to survey
  // Expected API: POST /api/survey/:surveyId/photos
  const savePhoto = () => {
    if (capturedPhoto) {
      // TODO: Convert dataURL to blob and upload
      toast.success('Photo saved to survey');
      console.log('[Camera] Saving photo to survey');
      handleClose();
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  const deletePhoto = () => {
    setCapturedPhoto(null);
    toast.info('Photo discarded');
  };

  const handleClose = () => {
    stopCamera();
    setCapturedPhoto(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[10000]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div 
        className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl w-full max-w-2xl m-4"
        style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 border-b dark:border-gray-700" style={{
          background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
          color: 'white'
        }}>
          <div className="flex items-center gap-2">
            <Camera size={20} strokeWidth={2.5} />
            <div style={{ fontSize: '18px', fontWeight: '700' }}>Camera Interface</div>
          </div>
          <Button
            onClick={handleClose}
            size="sm"
            className="h-9 px-4 shadow-lg"
            style={{ 
              background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', 
              color: '#fff',
              fontWeight: '700',
              border: '2px solid rgba(255,255,255,0.3)'
            }}
          >
            <X size={16} className="mr-1.5" strokeWidth={2.5} />
            Close
          </Button>
        </div>

        {/* Camera View */}
        <div className="flex-1 flex items-center justify-center bg-black p-4 relative overflow-hidden">
          {!capturedPhoto ? (
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="max-w-full max-h-full rounded"
                style={{ display: isStreaming ? 'block' : 'none' }}
              />
              {!isStreaming && (
                <div className="text-center">
                  <Camera size={64} className="text-gray-400 mx-auto mb-4" />
                  <p className="text-white mb-4">Click "Start Camera" to begin</p>
                  <Button
                    onClick={startCamera}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Camera size={18} className="mr-2" />
                    Start Camera
                  </Button>
                </div>
              )}
              <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>
          ) : (
            <img 
              src={capturedPhoto} 
              alt="Captured" 
              className="max-w-full max-h-full rounded"
            />
          )}
        </div>

        {/* Controls */}
        <div className="px-4 py-3 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="flex justify-center gap-3">
            {!capturedPhoto ? (
              <>
                {isStreaming && (
                  <Button
                    onClick={capturePhoto}
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                    style={{ fontWeight: '700' }}
                  >
                    <Camera size={20} className="mr-2" strokeWidth={2.5} />
                    Capture Photo
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button
                  onClick={retakePhoto}
                  size="sm"
                  variant="outline"
                  className="hover:bg-orange-50"
                >
                  <RotateCw size={16} className="mr-2" />
                  Retake
                </Button>
                <Button
                  onClick={deletePhoto}
                  size="sm"
                  variant="outline"
                  className="hover:bg-red-50"
                >
                  <Trash2 size={16} className="mr-2" />
                  Delete
                </Button>
                <Button
                  onClick={savePhoto}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white"
                  style={{ fontWeight: '700' }}
                >
                  <Download size={16} className="mr-2" />
                  Save Photo
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="px-4 py-2 text-center text-sm text-gray-600 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/20 border-t dark:border-gray-700">
          <p style={{ fontWeight: '600' }}>
            📸 TODO: Camera integration pending. This interface will capture survey photos.
          </p>
        </div>
      </div>
    </div>
  );
}