import React, { useState } from 'react';
import { AppState, Era } from './types';
import Camera from './components/Camera';
import EraSelector from './components/EraSelector';
import ResultViewer from './components/ResultViewer';
import { transformImage } from './services/geminiService';
import { Hourglass } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [originalImage, setOriginalImage] = useState<string>('');
  const [resultImage, setResultImage] = useState<string>('');
  const [loadingText, setLoadingText] = useState<string>('Initializing Chrono-Sequence...');

  // State Transitions
  const startCamera = () => setAppState(AppState.CAMERA);
  
  const handleCapture = (imageSrc: string) => {
    setOriginalImage(imageSrc);
    setAppState(AppState.PREVIEW);
  };

  const handleEraSelect = async (era: Era) => {
    setAppState(AppState.PROCESSING);
    setLoadingText(`Traveling to ${era.name}...`);
    
    try {
      const generatedImage = await transformImage(originalImage, era.prompt);
      setResultImage(generatedImage);
      setAppState(AppState.RESULT);
    } catch (error) {
      console.error(error);
      alert('Time travel failed. The vortex collapsed. Please try again.');
      setAppState(AppState.PREVIEW);
    }
  };

  const resetApp = () => {
    setAppState(AppState.HOME);
    setOriginalImage('');
    setResultImage('');
  };

  const updateResultImage = (newImage: string) => {
    setResultImage(newImage);
  };

  return (
    <div className="min-h-screen bg-time-dark text-white font-sans selection:bg-neon-pink selection:text-white">
      {/* Header */}
      <header className="p-6 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-blue to-neon-pink animate-pulse-fast" />
          <h1 className="text-2xl font-bold tracking-tighter">
            CHRONO<span className="text-neon-blue">SNAP</span>
          </h1>
        </div>
        {appState !== AppState.HOME && (
             <div className="text-xs font-mono text-neon-blue border border-neon-blue px-2 py-1 rounded">
                STATUS: ONLINE
             </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto py-8">
        
        {/* HOME STATE */}
        {appState === AppState.HOME && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <h2 className="text-5xl md:text-7xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
              TIME TRAVEL <br /><span className="text-neon-pink">PHOTO BOOTH</span>
            </h2>
            <p className="text-gray-400 max-w-xl text-lg mb-10">
              Insert yourself into history. Powered by Gemini AI. <br/>
              Choose your era, edit with text, and analyze the timeline.
            </p>
            <button
              onClick={startCamera}
              className="group relative px-8 py-4 bg-transparent overflow-hidden rounded-full"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-neon-blue to-neon-pink opacity-80 group-hover:opacity-100 transition-opacity" />
              <div className="absolute inset-0 w-full h-full blur-lg bg-gradient-to-r from-neon-blue to-neon-pink opacity-50" />
              <span className="relative text-xl font-bold text-white flex items-center">
                Start Journey <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </span>
            </button>
          </div>
        )}

        {/* CAMERA STATE */}
        {appState === AppState.CAMERA && (
          <Camera 
            onCapture={handleCapture} 
            onCancel={() => setAppState(AppState.HOME)} 
          />
        )}

        {/* PREVIEW / ERA SELECTION STATE */}
        {appState === AppState.PREVIEW && (
          <EraSelector 
            imageSrc={originalImage}
            onSelect={handleEraSelect}
            onCancel={() => setAppState(AppState.CAMERA)}
          />
        )}

        {/* PROCESSING STATE */}
        {appState === AppState.PROCESSING && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="relative mb-8">
                <Hourglass className="w-24 h-24 text-neon-blue animate-spin-slow" />
                <div className="absolute inset-0 w-24 h-24 border-4 border-neon-pink rounded-full animate-ping opacity-20"></div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-2 animate-pulse">{loadingText}</h3>
            <p className="text-gray-400">Calibrating flux capacitor...</p>
          </div>
        )}

        {/* RESULT STATE */}
        {appState === AppState.RESULT && (
          <ResultViewer 
            originalImage={originalImage}
            resultImage={resultImage}
            onReset={resetApp}
            onUpdateResult={updateResultImage}
          />
        )}

      </main>
      
      <footer className="fixed bottom-4 right-4 text-xs text-gray-600 font-mono">
        Powered by Gemini 2.5 Flash & 3.0 Pro
      </footer>
    </div>
  );
};

export default App;
