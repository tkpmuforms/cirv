
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, RotateCcw, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";

interface ImageCaptureProps {
  value: string;
  onChange: (image: string) => void;
  error?: string;
  isValidating?: boolean;
}

export function ImageCapture({ value, onChange, error, isValidating = false }: ImageCaptureProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      setIsCapturing(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    
    setIsCapturing(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      setIsProcessing(true);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg');
        onChange(imageData);
        stopCamera();
      }
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onChange(event.target.result as string);
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCancelCapture = () => {
    stopCamera();
  };

  const clearImage = () => {
    onChange("");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  // Show loading state when processing or validating
  const isLoading = isProcessing || isValidating;

  return (
    <div className="space-y-2">
      <div className="relative h-48 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
        {isCapturing ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="h-full w-full object-cover"
          />
        ) : value ? (
          <div className="relative h-full w-full">
            <img 
              src={value} 
              alt="Captured" 
              className="h-full w-full object-cover" 
            />
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              </div>
            ) : (
              <>
                <div className="absolute bottom-2 right-2">
                  <Button 
                    type="button" 
                    size="icon" 
                    variant="secondary"
                    onClick={clearImage}
                    disabled={isLoading}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
                <div className="absolute top-2 right-2">
                  {error ? (
                    <div className="bg-red-100 text-red-800 p-1 rounded-full">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                  ) : (
                    <div className="bg-green-100 text-green-800 p-1 rounded-full">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-gray-500">No image captured</p>
              <div className="mt-2 flex gap-2 justify-center">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={startCamera}
                  disabled={isLoading}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Camera
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                  disabled={isLoading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {isCapturing && (
        <div className="flex justify-center gap-2">
          <Button type="button" variant="outline" onClick={handleCancelCapture} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="button" onClick={captureImage} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Capture"
            )}
          </Button>
        </div>
      )}
      
      {error && <p className="text-sm text-red-500">{error}</p>}
      
      {isValidating && !error && (
        <p className="text-sm text-primary">Validating image...</p>
      )}
      
      <input 
        type="file" 
        accept="image/*" 
        ref={inputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        disabled={isLoading}
      />
      
      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
