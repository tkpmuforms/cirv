import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, RotateCcw, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";

interface ImageCaptureProps {
  value: string;
  onChange: (image: string) => void;
  error?: string;
  isValidating?: boolean;
  isLicense?: boolean; // Prop to identify if this is a license image
  onClear?: () => void; // Add onClear prop
}

export function ImageCapture({ 
  value, 
  onChange, 
  error, 
  isValidating = false,
  isLicense = false,
  onClear
}: ImageCaptureProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const processCanvasRef = useRef<HTMLCanvasElement>(null);

  // Create processing canvas for image transformations
  useEffect(() => {
    if (!processCanvasRef.current) {
      const canvas = document.createElement('canvas');
      processCanvasRef.current = canvas;
    }
  }, []);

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

  // Process image to resize and ensure it's in a stable format
  const processImage = (originalImageData: string): Promise<string> => {
    return new Promise((resolve) => {
      if (!processCanvasRef.current) {
        resolve(originalImageData);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = processCanvasRef.current!;
        const ctx = canvas.getContext('2d')!;
        
        // Default dimensions
        let targetWidth = img.width;
        let targetHeight = img.height;
        
        // For license images, we want landscape orientation with fixed dimensions
        if (isLicense) {
          // Fixed dimensions for license images (landscape orientation)
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 650;
          
          // Default to landscape orientation
          canvas.width = MAX_WIDTH;
          canvas.height = MAX_HEIGHT;
          
          // Clear canvas with white background
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          // Determine if we need to rotate the image (if height > width)
          const needsRotation = img.height > img.width;
          
          if (needsRotation) {
            // We need to rotate to landscape orientation
            // Save context state
            ctx.save();
            
            // Translate and rotate 90 degrees counterclockwise
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(-Math.PI / 2); // 90 degrees counterclockwise
            
            // Calculate scaled dimensions to maintain aspect ratio
            const scale = Math.min(MAX_HEIGHT / img.width, MAX_WIDTH / img.height);
            targetWidth = img.width * scale;
            targetHeight = img.height * scale;
            
            // Draw rotated image
            ctx.drawImage(
              img, 
              -targetHeight / 2, // Swap dimensions because we're rotated
              -targetWidth / 2, 
              targetHeight, 
              targetWidth
            );
            
            // Restore context state
            ctx.restore();
          } else {
            // No rotation needed, just resize to fit
            const scale = Math.min(MAX_WIDTH / img.width, MAX_HEIGHT / img.height);
            targetWidth = img.width * scale;
            targetHeight = img.height * scale;
            
            // Center image in canvas
            const x = (MAX_WIDTH - targetWidth) / 2;
            const y = (MAX_HEIGHT - targetHeight) / 2;
            
            ctx.drawImage(img, x, y, targetWidth, targetHeight);
          }
        } else {
          // For non-license images, just maintain aspect ratio with a reasonable size limit
          const MAX_DIMENSION = 1200;
          
          if (img.width > MAX_DIMENSION || img.height > MAX_DIMENSION) {
            if (img.width > img.height) {
              targetWidth = MAX_DIMENSION;
              targetHeight = (img.height / img.width) * MAX_DIMENSION;
            } else {
              targetHeight = MAX_DIMENSION;
              targetWidth = (img.width / img.height) * MAX_DIMENSION;
            }
          }
          
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          
          // Clear canvas with white background before drawing
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        }
        
        // Convert to JPEG with fixed quality (0.95) to match CarImageUpload
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      
      // Handle image loading errors
      img.onerror = () => {
        console.error("Error loading image for processing");
        resolve(originalImageData);
      };
      
      img.src = originalImageData;
    });
  };

  const captureImage = async () => {
    if (videoRef.current && canvasRef.current) {
      setIsProcessing(true);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        // Fill with white background first
        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Then draw the image
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg', 0.95);
        
        // Process image before passing it to parent
        const processedImageData = await processImage(imageData);
        onChange(processedImageData);
        stopCamera();
      }
      setIsProcessing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          // Process image before passing it to parent
          const processedImageData = await processImage(event.target.result as string);
          onChange(processedImageData);
          setIsProcessing(false);
        }
      };
      reader.onerror = () => {
        console.error("Error reading file");
        setIsProcessing(false);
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
    if (onClear) {
      onClear();
    }
  };

  // Handle errors - allow retrying when there's an error
  const handleErrorAction = () => {
    if (error) {
      clearImage();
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
                    <div 
                      className="bg-red-100 text-red-800 p-1 rounded-full cursor-pointer"
                      onClick={handleErrorAction}
                      title="Click to retry"
                    >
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
      
      {error && (
        <p className="text-sm text-red-500 cursor-pointer" onClick={handleErrorAction}>
          {error} <span className="underline">Click to retry</span>
        </p>
      )}
      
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
