import React, { useState } from 'react';
import { Camera, UploadCloud, CheckCircle, XCircle } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import useAuthStore from '../../store/useAuthStore';

const DiseaseDetectionModule = ({ fullPage }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const token = useAuthStore((state) => state.token);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
      setError(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
    else if (e.type === "drop") {
      setDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const selected = e.dataTransfer.files[0];
        setFile(selected);
        setPreview(URL.createObjectURL(selected));
      }
    }
  };

  const analyzeImage = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE_URL}/api/disease-detect`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.message || 'Detection failed');
      }
    } catch (err) {
      setError('Server error. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`bg-white rounded-3xl p-6 border border-slate-100 shadow-sm ${fullPage ? 'h-full' : ''}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Camera className="w-5 h-5 text-blue-500" />
            Crop Disease Detection
          </h3>
          <p className="text-sm text-slate-400">Upload a leaf photo for instant diagnosis</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1">
          <div 
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 cursor-pointer group h-64 flex flex-col items-center justify-center
              ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-slate-100'}
              ${preview ? 'border-blue-500' : ''}
            `}
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrag}
            onClick={() => document.getElementById('file-upload').click()}
          >
            <input type="file" id="file-upload" className="hidden" accept="image/*" onChange={handleFileChange} />
            
            {preview ? (
              <div className="relative w-full h-full">
                <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                <button 
                  onClick={(e) => { e.stopPropagation(); setFile(null); setPreview(null); setResult(null); }}
                  className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600"
                >
                  <XCircle size={20} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-8 h-8 text-blue-500" />
                </div>
                <h4 className="text-slate-800 font-semibold mb-1">Click to upload or drag leaf photo</h4>
                <p className="text-slate-400 text-xs">Supports JPG, PNG (Max 5MB)</p>
              </>
            )}
          </div>

          <button 
            onClick={analyzeImage}
            disabled={!file || loading}
            className="w-full mt-4 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Analyze Leaf'}
          </button>
        </div>

        {result && (
          <div className="flex-1 bg-emerald-50 rounded-2xl p-6 border border-emerald-100 animate-fade-in">
            <h4 className="font-bold text-emerald-800 mb-4 flex items-center gap-2">
              <CheckCircle size={20} /> Analysis Result
            </h4>
            
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Detected Disease</p>
                <p className="text-xl font-bold text-slate-800 break-words">{result.disease.replace(/_/g, ' ')}</p>
              </div>
              
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Confidence Score</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${result.confidence * 100}%` }}></div>
                  </div>
                  <span className="font-bold text-slate-700">{(result.confidence * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="flex-1 bg-red-50 rounded-2xl p-6 border border-red-100 flex items-center justify-center text-red-600 font-medium">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiseaseDetectionModule;