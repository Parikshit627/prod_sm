
import { useState, useEffect } from 'react';
import { Camera, FileText, AlertCircle, CheckCircle, Home } from 'lucide-react';
import { getSurveyData, SurveyData } from './utils/surveyStorage';

interface SurveyViewerProps {
  surveyId: string;
  onBack?: () => void;
}

export function SurveyViewer({ surveyId, onBack }: SurveyViewerProps) {
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'photos' | 'documents'>('photos');

  useEffect(() => {
    // Load survey data from storage
    const loadSurvey = async () => {
      setLoading(true);
      setError(null);

      try {
        // Simulate network delay for realistic feel
        await new Promise(resolve => setTimeout(resolve, 500));

        const data = getSurveyData(surveyId);

        if (!data) {
          setError('Survey not found or has expired');
          return;
        }

        setSurveyData(data);
      } catch (err) {
        setError('Failed to load survey data');
        console.error('Error loading survey:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSurvey();
  }, [surveyId]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading Survey...</h2>
          <p className="text-sm text-slate-600">Please wait while we fetch your survey data</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !surveyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-red-200">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Survey Not Found</h2>
          <p className="text-slate-600 mb-6">
            {error || 'The survey you\'re looking for doesn\'t exist or has expired.'}
          </p>
          {onBack && (
            <button
              onClick={onBack}
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all inline-flex items-center gap-2"
            >
              <Home size={18} />
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  const { surveyReference, department, photos, documents, metadata } = surveyData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-900 to-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">Survey Viewer</h1>
              <p className="text-blue-100 text-sm sm:text-base">{surveyReference}</p>
            </div>
            {onBack && (
              <button
                onClick={onBack}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-semibold transition-all inline-flex items-center gap-2 text-sm"
              >
                <Home size={18} />
                <span className="hidden sm:inline">Back to Editor</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Survey Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-6 border border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-purple-600" size={24} />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase tracking-wide">Department</div>
                <div className="font-semibold text-slate-900">{department}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Camera className="text-blue-600" size={24} />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase tracking-wide">Total Photos</div>
                <div className="font-semibold text-slate-900">{metadata.totalPhotos}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <FileText className="text-emerald-600" size={24} />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase tracking-wide">Total Documents</div>
                <div className="font-semibold text-slate-900">{metadata.totalDocuments}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-md mb-6 border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-2">
            <button
              onClick={() => setActiveTab('photos')}
              className={`flex items-center justify-center gap-2 px-6 py-4 font-semibold transition-all ${activeTab === 'photos'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
            >
              <Camera size={20} />
              <span>Photos ({photos.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`flex items-center justify-center gap-2 px-6 py-4 font-semibold transition-all ${activeTab === 'documents'
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
            >
              <FileText size={20} />
              <span>Documents ({documents.length})</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        {activeTab === 'photos' && (
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Camera className="text-blue-600" size={24} />
              Photo Gallery
            </h2>

            {photos.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="text-slate-400" size={36} />
                </div>
                <p className="text-slate-500">No photos available</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="group relative bg-slate-50 rounded-lg overflow-hidden border border-slate-200 hover:shadow-lg transition-all"
                  >
                    <div className="aspect-square bg-slate-200 flex items-center justify-center">
                      {photo.imageUrl ? (
                        <img
                          src={photo.imageUrl}
                          alt={photo.customName || photo.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Camera className="text-slate-400" size={48} />
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-blue-600">#{index + 1}</span>
                        {photo.category && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${photo.category === 'spot' ? 'bg-red-100 text-red-700' :
                            photo.category === 'initial' ? 'bg-yellow-100 text-yellow-700' :
                              photo.category === 'intermediate' ? 'bg-orange-100 text-orange-700' :
                                'bg-green-100 text-green-700'
                            }`}>
                            {photo.category === 'spot' ? 'SPOT' :
                              photo.category === 'initial' ? 'INI' :
                                photo.category === 'intermediate' ? 'INT' : 'COM'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 font-medium truncate">
                        {photo.customName || photo.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="text-emerald-600" size={24} />
              Document Gallery
            </h2>

            {documents.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="text-slate-400" size={36} />
                </div>
                <p className="text-slate-500">No documents available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {documents.map((doc, index) => (
                  <div
                    key={doc.id}
                    className="group bg-slate-50 rounded-lg overflow-hidden border border-slate-200 hover:shadow-lg transition-all"
                  >
                    <div className="aspect-[4/3] bg-slate-200 flex items-center justify-center p-4">
                      {doc.imageUrl ? (
                        <img
                          src={doc.imageUrl}
                          alt={doc.customName || doc.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <FileText className="text-slate-400" size={64} />
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-emerald-600">DOC #{index + 1}</span>
                        {doc.isPDF && (
                          <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">
                            PDF
                          </span>
                        )}
                      </div>
                      {doc.documentType && (
                        <div className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mb-2 inline-block font-semibold">
                          {doc.documentType}
                        </div>
                      )}
                      <p className="text-sm text-slate-700 font-medium">
                        {doc.customName || doc.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-slate-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-slate-500">
            <p>Powered by <span className="font-semibold text-slate-900">SURVEYMASTER</span></p>
            <p className="mt-1">Survey ID: {surveyId}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
