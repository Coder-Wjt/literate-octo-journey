import React, { useRef, useState, useCallback } from 'react';
import { Camera as CameraIcon, Upload, RotateCcw } from 'lucide-react';

interface CameraProps {
  onCapture: (imageSrc: string) => void;
  onCancel: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('Could not access camera. Please try uploading a file instead.');
      console.error(err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  // Start camera on mount
  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const takePhoto = useCallback(() => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Flip horizontally for mirror effect if using front camera usually
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0);
        const imageSrc = canvas.toDataURL('image/jpeg', 0.9);
        stopCamera();
        onCapture(imageSrc);
      }
    }
  }, [onCapture, stream]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        stopCamera();
        onCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-4 animate-fade-in">
      <div className="relative w-full aspect-video bg-black rounded-3xl overflow-hidden border-4 border-neon-blue shadow-[0_0_20px_rgba(0,242,255,0.3)]">
        {!stream && !error ? (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400">
            Initializing Chrono-Visor...
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex items-center justify-center text-red-400 p-4 text-center">
            {error}
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100"
          />
        )}
      </div>

      <div className="flex gap-6 mt-8">
        <button
          onClick={onCancel}
          className="px-6 py-3 rounded-full bg-gray-800 hover:bg-gray-700 text-white font-semibold transition-all border border-gray-600"
        >
          Cancel
        </button>

        {stream && (
          <button
            onClick={takePhoto}
            className="w-16 h-16 rounded-full bg-white border-4 border-gray-300 flex items-center justify-center shadow-lg hover:scale-105 transition-transform active:scale-95 group"
          >
            <div className="w-12 h-12 rounded-full bg-neon-pink group-hover:bg-pink-600 transition-colors" />
          </button>
        )}

        <label className="flex items-center justify-center px-6 py-3 rounded-full bg-time-mid hover:bg-indigo-900 text-white font-semibold cursor-pointer transition-all border border-indigo-500 hover:border-neon-blue">
          <Upload className="w-5 h-5 mr-2" />
          <span>Upload</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>
      
      {stream && (
        <p className="mt-4 text-gray-400 text-sm">
          <CameraIcon className="inline w-4 h-4 mr-1" />
          Center your face for best results
        </p>
      )}
    </div>
  );
};

export default Camera;
