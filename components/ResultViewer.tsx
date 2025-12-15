import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { Sparkles, Download, ScanEye, RefreshCw, Send, ArrowLeft } from 'lucide-react';
import { analyzeImageContent, transformImage } from '../services/geminiService';

interface ResultViewerProps {
  originalImage: string;
  resultImage: string;
  onReset: () => void;
  onUpdateResult: (newImage: string) => void;
}

const ResultViewer: React.FC<ResultViewerProps> = ({ originalImage, resultImage, onReset, onUpdateResult }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult>({ text: '', isLoading: false });
  const [customPrompt, setCustomPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'compare' | 'result'>('result');

  const handleAnalyze = async () => {
    setAnalysis({ text: '', isLoading: true });
    try {
      const text = await analyzeImageContent(resultImage);
      setAnalysis({ text, isLoading: false });
    } catch (e) {
      setAnalysis({ text: 'Failed to analyze temporal data.', isLoading: false });
    }
  };

  const handleCustomEdit = async () => {
    if (!customPrompt.trim()) return;
    setIsEditing(true);
    try {
      // Use original for best quality re-transformation, or result? 
      // The prompt asks to "edit images". Usually better to edit the current result if refining, 
      // or original if totally changing. Let's assume refining the current result.
      const newImage = await transformImage(resultImage, customPrompt);
      onUpdateResult(newImage);
      setCustomPrompt('');
    } catch (e) {
      alert("Temporal distortion detected (Error generating image).");
    } finally {
      setIsEditing(false);
    }
  };

  const downloadImage = () => {
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `chronosnap-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 flex flex-col lg:flex-row gap-8">
      {/* Left Column: Image Display */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-4">
          <button 
            onClick={onReset}
            className="flex items-center text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Start
          </button>
          
          <div className="flex bg-time-mid rounded-lg p-1">
            <button
              onClick={() => setActiveTab('result')}
              className={`px-4 py-1 rounded-md text-sm font-medium transition-all ${activeTab === 'result' ? 'bg-neon-blue text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Result
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`px-4 py-1 rounded-md text-sm font-medium transition-all ${activeTab === 'compare' ? 'bg-neon-blue text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Compare
            </button>
          </div>
        </div>

        <div className="relative rounded-2xl overflow-hidden border-2 border-neon-blue shadow-[0_0_30px_rgba(0,242,255,0.15)] bg-black min-h-[400px] flex items-center justify-center">
            {isEditing && (
                 <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
                    <RefreshCw className="w-12 h-12 text-neon-pink animate-spin mb-4" />
                    <p className="text-xl font-bold text-white animate-pulse">Refining Timeline...</p>
                 </div>
            )}

            {activeTab === 'result' ? (
                 <img src={resultImage} alt="Time Travel Result" className="w-full h-auto" />
            ) : (
                <div className="grid grid-cols-2 h-full w-full">
                    <div className="relative border-r border-gray-700">
                        <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                        <span className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-xs">Original</span>
                    </div>
                    <div className="relative">
                        <img src={resultImage} alt="Result" className="w-full h-full object-cover" />
                        <span className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-xs">Result</span>
                    </div>
                </div>
            )}
        </div>
        
        <div className="flex justify-end mt-4">
             <button
              onClick={downloadImage}
              className="flex items-center px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition-colors border border-gray-600"
            >
              <Download className="w-4 h-4 mr-2" /> Save Photo
            </button>
        </div>
      </div>

      {/* Right Column: Tools */}
      <div className="lg:w-96 flex flex-col gap-6">
        
        {/* Magic Editor */}
        <div className="bg-time-light p-6 rounded-2xl border border-gray-700 shadow-xl">
            <h3 className="text-xl font-bold flex items-center mb-4 text-neon-pink">
                <Sparkles className="w-5 h-5 mr-2" /> Magic Edit
            </h3>
            <p className="text-gray-400 text-sm mb-4">
                Use text prompts to refine your image. E.g., "Add a retro filter", "Remove background people".
            </p>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCustomEdit()}
                    placeholder="Describe your edit..."
                    className="flex-1 bg-black/30 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-neon-pink"
                />
                <button 
                    onClick={handleCustomEdit}
                    disabled={!customPrompt.trim() || isEditing}
                    className="p-2 bg-neon-pink hover:bg-pink-600 rounded-lg text-white disabled:opacity-50 transition-colors"
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        </div>

        {/* Analyzer */}
        <div className="bg-time-light p-6 rounded-2xl border border-gray-700 shadow-xl flex-1 flex flex-col">
            <h3 className="text-xl font-bold flex items-center mb-4 text-neon-blue">
                <ScanEye className="w-5 h-5 mr-2" /> Image Analysis
            </h3>
            
            <div className="flex-1 bg-black/30 rounded-lg p-4 mb-4 overflow-y-auto max-h-60 border border-gray-800">
                {analysis.isLoading ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <RefreshCw className="w-6 h-6 animate-spin mr-2" /> Scanning pixels...
                    </div>
                ) : analysis.text ? (
                    <div className="prose prose-invert prose-sm">
                        <p className="whitespace-pre-wrap">{analysis.text}</p>
                    </div>
                ) : (
                    <div className="text-gray-500 text-center text-sm mt-8">
                        Click analyze to identify era, clothing, and context details using Gemini 3 Pro.
                    </div>
                )}
            </div>
            
            <button 
                onClick={handleAnalyze}
                disabled={analysis.isLoading}
                className="w-full py-3 bg-time-mid hover:bg-indigo-900 border border-neon-blue/50 text-neon-blue font-bold rounded-lg transition-all hover:shadow-[0_0_15px_rgba(0,242,255,0.2)]"
            >
                {analysis.text ? 'Re-Analyze Scene' : 'Analyze Scene'}
            </button>
        </div>

      </div>
    </div>
  );
};

export default ResultViewer;
