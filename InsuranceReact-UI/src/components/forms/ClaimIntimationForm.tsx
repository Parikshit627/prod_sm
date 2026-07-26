import React, { useState } from 'react';
import { Bell, FileText, Calendar, MapPin, Phone, Mail, User, Building } from 'lucide-react';

interface ClaimIntimationFormProps {
  onNext: () => void;
  showToast: (message: string) => void;
  selectedCase?: any;
}

export function ClaimIntimationForm({ onNext, showToast, selectedCase }: ClaimIntimationFormProps) {
  console.log('[ClaimIntimationForm] Component rendered', { selectedCase });
  const [formData, setFormData] = useState({
    claimNumber: selectedCase?.claimNumber || 'CLM/2024/001234',
    intimationDate: new Date().toISOString().split('T')[0],
    intimationTime: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
    intimatedBy: '',
    relationToInsured: 'Self',
    contactNumber: '',
    email: '',
    alternateContact: '',
    
    // Incident Details
    incidentDate: '',
    incidentTime: '',
    incidentLocation: '',
    policeStation: '',
    firNumber: '',
    firDate: '',
    
    // Initial Description
    briefDescription: '',
    damageNature: 'Accident',
    vehicleDriveable: 'yes',
    
    // Workshop Details
    workshopName: '',
    workshopAddress: '',
    workshopContact: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    console.log('[ClaimIntimationForm] handleChange', { name: e.target.name, value: e.target.value });
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    console.log('[ClaimIntimationForm] handleSave triggered');
    showToast('Claim intimation details saved successfully');
  };

  const handleNext = () => {
    console.log('[ClaimIntimationForm] handleNext triggered');
    showToast('Proceeding to Loss Details');
    onNext();
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900 p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <Bell className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-white text-2xl font-semibold">Claim Intimation</h2>
            <p className="text-blue-100 dark:text-blue-200 text-sm mt-1">Initial claim registration and intimation details</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Claim Reference Section */}
        <div className="bg-blue-50 dark:bg-gray-800 p-4 rounded-lg border border-blue-200 dark:border-gray-700">
          <h3 className="text-blue-900 dark:text-blue-300 font-semibold mb-3 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Claim Reference
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Claim Number *
              </label>
              <input
                type="text"
                name="claimNumber"
                value={formData.claimNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Intimation Date *
              </label>
              <input
                type="date"
                name="intimationDate"
                value={formData.intimationDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Intimation Time *
              </label>
              <input
                type="time"
                name="intimationTime"
                value={formData.intimationTime}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Intimator Details */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-900 dark:text-gray-100 font-semibold mb-3 flex items-center gap-2">
            <User className="h-5 w-5" />
            Intimator Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Intimated By *
              </label>
              <input
                type="text"
                name="intimatedBy"
                value={formData.intimatedBy}
                onChange={handleChange}
                placeholder="Enter name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Relation to Insured *
              </label>
              <select
                name="relationToInsured"
                value={formData.relationToInsured}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Self">Self</option>
                <option value="Family Member">Family Member</option>
                <option value="Driver">Driver</option>
                <option value="Workshop">Workshop</option>
                <option value="Agent">Agent</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Contact Number *
              </label>
              <input
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="+91 XXXXX XXXXX"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="email@example.com"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Alternate Contact
              </label>
              <input
                type="tel"
                name="alternateContact"
                value={formData.alternateContact}
                onChange={handleChange}
                placeholder="+91 XXXXX XXXXX"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Incident Information */}
        <div className="bg-orange-50 dark:bg-gray-800 p-4 rounded-lg border border-orange-200 dark:border-gray-700">
          <h3 className="text-orange-900 dark:text-orange-300 font-semibold mb-3 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Incident Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date of Incident *
              </label>
              <input
                type="date"
                name="incidentDate"
                value={formData.incidentDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Time of Incident *
              </label>
              <input
                type="time"
                name="incidentTime"
                value={formData.incidentTime}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nature of Damage *
              </label>
              <select
                name="damageNature"
                value={formData.damageNature}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Accident">Accident</option>
                <option value="Theft">Theft</option>
                <option value="Fire">Fire</option>
                <option value="Natural Calamity">Natural Calamity</option>
                <option value="Vandalism">Vandalism</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Incident Location *
              </label>
              <input
                type="text"
                name="incidentLocation"
                value={formData.incidentLocation}
                onChange={handleChange}
                placeholder="Complete address with landmarks"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Driveable? *
              </label>
              <select
                name="vehicleDriveable"
                value={formData.vehicleDriveable}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
        </div>

        {/* FIR Details */}
        <div className="bg-red-50 dark:bg-gray-800 p-4 rounded-lg border border-red-200 dark:border-gray-700">
          <h3 className="text-red-900 dark:text-red-300 font-semibold mb-3">
            FIR / Police Details (if applicable)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Police Station
              </label>
              <input
                type="text"
                name="policeStation"
                value={formData.policeStation}
                onChange={handleChange}
                placeholder="Police station name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                FIR Number
              </label>
              <input
                type="text"
                name="firNumber"
                value={formData.firNumber}
                onChange={handleChange}
                placeholder="Enter FIR number"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                FIR Date
              </label>
              <input
                type="date"
                name="firDate"
                value={formData.firDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Workshop Details */}
        <div className="bg-green-50 dark:bg-gray-800 p-4 rounded-lg border border-green-200 dark:border-gray-700">
          <h3 className="text-green-900 dark:text-green-300 font-semibold mb-3 flex items-center gap-2">
            <Building className="h-5 w-5" />
            Workshop / Garage Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Workshop Name
              </label>
              <input
                type="text"
                name="workshopName"
                value={formData.workshopName}
                onChange={handleChange}
                placeholder="Enter workshop name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Workshop Contact
              </label>
              <input
                type="tel"
                name="workshopContact"
                value={formData.workshopContact}
                onChange={handleChange}
                placeholder="+91 XXXXX XXXXX"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Workshop Address
              </label>
              <textarea
                name="workshopAddress"
                value={formData.workshopAddress}
                onChange={handleChange}
                rows={2}
                placeholder="Complete address"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Brief Description */}
        <div className="bg-purple-50 dark:bg-gray-800 p-4 rounded-lg border border-purple-200 dark:border-gray-700">
          <h3 className="text-purple-900 dark:text-purple-300 font-semibold mb-3">
            Brief Description of Incident
          </h3>
          <textarea
            name="briefDescription"
            value={formData.briefDescription}
            onChange={handleChange}
            rows={4}
            placeholder="Provide a detailed description of how the incident occurred..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors flex items-center gap-2"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Save Details
          </button>
          <button
            onClick={handleNext}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors flex items-center gap-2"
          >
            Next: Loss Details
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}