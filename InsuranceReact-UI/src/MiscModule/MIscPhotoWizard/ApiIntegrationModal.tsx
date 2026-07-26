/**
 * API Integration Modal
 * 
 * Allows users to connect to SURVEYMASTER or other external survey systems.
 * Once connected, all survey details and media will be fetched from the API.
 */

import { useState } from 'react';
import { X, Loader2, Cloud, CheckCircle2, AlertCircle } from 'lucide-react';
import { authenticateWithSurveyMaster, loadSurveyData, disconnectFromSurveyMaster } from './services/api';
import type { GalleryItem } from '../../App';
import type { SurveyDetails } from './SurveyDetailsModal';

interface ApiIntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (data: {
    surveyDetails: SurveyDetails;
    photos: GalleryItem[];
    documents: GalleryItem[];
  }) => void;
}

export function ApiIntegrationModal({ isOpen, onClose, onConnect }: ApiIntegrationModalProps) {
  const [step, setStep] = useState<'credentials' | 'reference' | 'loading' | 'success'>('credentials');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleAuthenticate = async () => {
    setError('');
    setLoading(true);

    const result = await authenticateWithSurveyMaster(username, password);

    setLoading(false);

    if (result.success) {
      setStep('reference');
    } else {
      setError(result.error || 'Authentication failed');
    }
  };

  const handleLoadSurvey = async () => {
    setError('');
    setLoading(true);
    setStep('loading');

    try {
      const data = await loadSurveyData(referenceNumber);

      if (!data.surveyDetails) {
        throw new Error('Survey not found');
      }

      // Convert API response to SurveyDetails format
      const surveyDetails: SurveyDetails = {
        referenceNumber: data.surveyDetails.referenceNumber,
        claimId: data.surveyDetails.claimId,
        department: data.surveyDetails.department,
        assetDetails: data.surveyDetails.assetDetails,
        vehicleNumber: data.surveyDetails.vehicleNumber,
        companyName: data.surveyDetails.companyName,
        surveyorName: data.surveyDetails.surveyorName,
        entityType: data.surveyDetails.entityType,
        phoneNumber: data.surveyDetails.phoneNumber,
        email: data.surveyDetails.email,
        website: data.surveyDetails.website,
        address: data.surveyDetails.address,
      };

      setStep('success');

      // Wait a moment to show success, then close and send data
      setTimeout(() => {
        onConnect({
          surveyDetails,
          photos: data.photos,
          documents: data.documents,
        });
        onClose();
        resetModal();
      }, 1500);
    } catch (err) {
      setLoading(false);
      setStep('reference');
      setError('Failed to load survey data. Please check the reference number.');
    }
  };

  const handleDisconnect = () => {
    disconnectFromSurveyMaster();
    resetModal();
    onClose();
  };

  const resetModal = () => {
    setStep('credentials');
    setUsername('');
    setPassword('');
    setReferenceNumber('');
    setError('');
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Cloud className="text-white" size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">SURVEYMASTER Integration</h2>
              <p className="text-xs text-slate-500">Connect to cloud database</p>
            </div>
          </div>
          <button
            onClick={handleDisconnect}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 'credentials' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Username / Email
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your password"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle size={16} className="text-red-500" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button
                onClick={handleAuthenticate}
                disabled={loading || !username || !password}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  'Connect to SURVEYMASTER'
                )}
              </button>
            </div>
          )}

          {step === 'reference' && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                <CheckCircle2 size={20} className="text-green-600" />
                <p className="text-sm text-green-700 font-medium">Successfully connected!</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Survey Reference Number
                </label>
                <input
                  type="text"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., SM0021/TASK/2025-26/00001"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle size={16} className="text-red-500" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button
                onClick={handleLoadSurvey}
                disabled={loading || !referenceNumber}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Loading Survey Data...
                  </>
                ) : (
                  'Load Survey'
                )}
              </button>
            </div>
          )}

          {step === 'loading' && (
            <div className="py-12 text-center">
              <Loader2 size={48} className="mx-auto text-blue-500 animate-spin mb-4" />
              <h3 className="font-bold text-slate-800 mb-2">Loading Survey Data</h3>
              <p className="text-sm text-slate-600">
                Fetching photos and documents from cloud...
              </p>
            </div>
          )}

          {step === 'success' && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} className="text-green-600" />
              </div>
              <h3 className="font-bold text-slate-800 mb-2">Survey Loaded Successfully!</h3>
              <p className="text-sm text-slate-600">
                Initializing Photo Wizard...
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 rounded-b-xl">
          <p className="text-xs text-slate-500 text-center">
            🔒 Secure connection to SURVEYMASTER API
          </p>
        </div>
      </div>
    </div>
  );
}
