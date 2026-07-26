import React, { useState } from 'react';
import { FileText, Shield, Calendar, User, Building2, DollarSign } from 'lucide-react';

interface PolicyDetailFormNewProps {
  onBack: () => void;
  onNext: () => void;
  showToast: (message: string) => void;
}

export function PolicyDetailFormNew({ onBack, onNext, showToast }: PolicyDetailFormNewProps) {
  const [formData, setFormData] = useState({
    // Policy Information
    policyNumber: '',
    policyType: 'Comprehensive',
    policyStartDate: '',
    policyEndDate: '',
    policyStatus: 'Active',
    
    // Insurer Details
    insurerName: '',
    insurerBranch: '',
    insurerCode: '',
    insurerAddress: '',
    insurerContact: '',
    insurerEmail: '',
    
    // Coverage Details
    idv: '',
    coverageType: 'Comprehensive',
    noClaimBonus: '',
    zeroDepreciation: 'no',
    engineProtect: 'no',
    rtiCover: 'no',
    passengerCover: 'no',
    
    // Insured Details
    insuredName: '',
    insuredAddress: '',
    insuredContact: '',
    insuredEmail: '',
    insuredPAN: '',
    insuredAadhar: '',
    
    // Premium Details
    basicPremium: '',
    ncbDiscount: '',
    loadings: '',
    totalPremium: '',
    gst: '',
    netPremium: '',
    
    // Nominee Details
    nomineeName: '',
    nomineeRelation: '',
    nomineeAge: '',
    
    // Hypothecation
    hypothecated: 'no',
    financierName: '',
    financierBranch: '',
    loanAccountNumber: '',
    
    // Additional Information
    previousClaims: 'no',
    previousClaimDetails: '',
    policyRemarks: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    showToast('Policy details saved successfully');
  };

  const handleNext = () => {
    showToast('Proceeding to Vehicle Particulars');
    onNext();
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-800 dark:to-indigo-800 p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="text-white text-2xl font-semibold">Policy Details</h2>
            <p className="text-purple-100 dark:text-purple-200 text-sm mt-1">Insurance policy and coverage information</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Policy Information */}
        <div className="bg-purple-50 dark:bg-gray-800 p-4 rounded-lg border border-purple-200 dark:border-gray-700">
          <h3 className="text-purple-900 dark:text-purple-300 font-semibold mb-3 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Policy Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Policy Number *
              </label>
              <input
                type="text"
                name="policyNumber"
                value={formData.policyNumber}
                onChange={handleChange}
                placeholder="Enter policy number"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Policy Type *
              </label>
              <select
                name="policyType"
                value={formData.policyType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Comprehensive">Comprehensive</option>
                <option value="Third Party">Third Party Only</option>
                <option value="Standalone OD">Standalone Own Damage</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Policy Status *
              </label>
              <select
                name="policyStatus"
                value={formData.policyStatus}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Active">Active</option>
                <option value="Expired">Expired</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Policy Start Date *
              </label>
              <input
                type="date"
                name="policyStartDate"
                value={formData.policyStartDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Policy End Date *
              </label>
              <input
                type="date"
                name="policyEndDate"
                value={formData.policyEndDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Insurer Details */}
        <div className="bg-blue-50 dark:bg-gray-800 p-4 rounded-lg border border-blue-200 dark:border-gray-700">
          <h3 className="text-blue-900 dark:text-blue-300 font-semibold mb-3 flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Insurer Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Insurer Name *
              </label>
              <input
                type="text"
                name="insurerName"
                value={formData.insurerName}
                onChange={handleChange}
                placeholder="Insurance company name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Branch / Office
              </label>
              <input
                type="text"
                name="insurerBranch"
                value={formData.insurerBranch}
                onChange={handleChange}
                placeholder="Branch name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Office Code
              </label>
              <input
                type="text"
                name="insurerCode"
                value={formData.insurerCode}
                onChange={handleChange}
                placeholder="Office code"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Office Address
              </label>
              <input
                type="text"
                name="insurerAddress"
                value={formData.insurerAddress}
                onChange={handleChange}
                placeholder="Complete address"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                name="insurerContact"
                value={formData.insurerContact}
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
                name="insurerEmail"
                value={formData.insurerEmail}
                onChange={handleChange}
                placeholder="insurer@example.com"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Coverage Details */}
        <div className="bg-green-50 dark:bg-gray-800 p-4 rounded-lg border border-green-200 dark:border-gray-700">
          <h3 className="text-green-900 dark:text-green-300 font-semibold mb-3 flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Coverage & Add-ons
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                IDV (Insured Declared Value) *
              </label>
              <input
                type="number"
                name="idv"
                value={formData.idv}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Coverage Type *
              </label>
              <select
                name="coverageType"
                value={formData.coverageType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Comprehensive">Comprehensive</option>
                <option value="Third Party">Third Party</option>
                <option value="Own Damage">Own Damage Only</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                No Claim Bonus (%)
              </label>
              <input
                type="number"
                name="noClaimBonus"
                value={formData.noClaimBonus}
                onChange={handleChange}
                placeholder="0-50%"
                max="50"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Zero Depreciation
              </label>
              <select
                name="zeroDepreciation"
                value={formData.zeroDepreciation}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">Not Covered</option>
                <option value="yes">Covered</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Engine Protection
              </label>
              <select
                name="engineProtect"
                value={formData.engineProtect}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">Not Covered</option>
                <option value="yes">Covered</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Return to Invoice (RTI)
              </label>
              <select
                name="rtiCover"
                value={formData.rtiCover}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">Not Covered</option>
                <option value="yes">Covered</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Passenger Cover
              </label>
              <select
                name="passengerCover"
                value={formData.passengerCover}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">Not Covered</option>
                <option value="yes">Covered</option>
              </select>
            </div>
          </div>
        </div>

        {/* Insured Details */}
        <div className="bg-yellow-50 dark:bg-gray-800 p-4 rounded-lg border border-yellow-200 dark:border-gray-700">
          <h3 className="text-yellow-900 dark:text-yellow-300 font-semibold mb-3 flex items-center gap-2">
            <User className="h-5 w-5" />
            Insured Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Insured Name *
              </label>
              <input
                type="text"
                name="insuredName"
                value={formData.insuredName}
                onChange={handleChange}
                placeholder="Full name as per policy"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Insured Address *
              </label>
              <textarea
                name="insuredAddress"
                value={formData.insuredAddress}
                onChange={handleChange}
                rows={2}
                placeholder="Complete address"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Contact Number *
              </label>
              <input
                type="tel"
                name="insuredContact"
                value={formData.insuredContact}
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
                name="insuredEmail"
                value={formData.insuredEmail}
                onChange={handleChange}
                placeholder="email@example.com"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                PAN Number
              </label>
              <input
                type="text"
                name="insuredPAN"
                value={formData.insuredPAN}
                onChange={handleChange}
                placeholder="XXXXX0000X"
                maxLength={10}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Aadhar Number
              </label>
              <input
                type="text"
                name="insuredAadhar"
                value={formData.insuredAadhar}
                onChange={handleChange}
                placeholder="XXXX XXXX XXXX"
                maxLength={12}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Premium Details */}
        <div className="bg-indigo-50 dark:bg-gray-800 p-4 rounded-lg border border-indigo-200 dark:border-gray-700">
          <h3 className="text-indigo-900 dark:text-indigo-300 font-semibold mb-3 flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Premium Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Basic Premium
              </label>
              <input
                type="number"
                name="basicPremium"
                value={formData.basicPremium}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                NCB Discount
              </label>
              <input
                type="number"
                name="ncbDiscount"
                value={formData.ncbDiscount}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Loadings / Add-ons
              </label>
              <input
                type="number"
                name="loadings"
                value={formData.loadings}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Total Premium (before GST)
              </label>
              <input
                type="number"
                name="totalPremium"
                value={formData.totalPremium}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                GST (18%)
              </label>
              <input
                type="number"
                name="gst"
                value={formData.gst}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Net Premium
              </label>
              <input
                type="number"
                name="netPremium"
                value={formData.netPremium}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Nominee Details */}
        <div className="bg-pink-50 dark:bg-gray-800 p-4 rounded-lg border border-pink-200 dark:border-gray-700">
          <h3 className="text-pink-900 dark:text-pink-300 font-semibold mb-3">
            Nominee Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nominee Name
              </label>
              <input
                type="text"
                name="nomineeName"
                value={formData.nomineeName}
                onChange={handleChange}
                placeholder="Enter nominee name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Relation
              </label>
              <select
                name="nomineeRelation"
                value={formData.nomineeRelation}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="">Select relation</option>
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Child">Child</option>
                <option value="Sibling">Sibling</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Age
              </label>
              <input
                type="number"
                name="nomineeAge"
                value={formData.nomineeAge}
                onChange={handleChange}
                placeholder="Age"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Hypothecation Details */}
        <div className="bg-red-50 dark:bg-gray-800 p-4 rounded-lg border border-red-200 dark:border-gray-700">
          <h3 className="text-red-900 dark:text-red-300 font-semibold mb-3">
            Hypothecation / Loan Details
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Hypothecated?
              </label>
              <select
                name="hypothecated"
                value={formData.hypothecated}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            
            {formData.hypothecated === 'yes' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-4 border-l-4 border-red-300 dark:border-red-700">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Financier Name *
                  </label>
                  <input
                    type="text"
                    name="financierName"
                    value={formData.financierName}
                    onChange={handleChange}
                    placeholder="Bank/Finance company name"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Branch
                  </label>
                  <input
                    type="text"
                    name="financierBranch"
                    value={formData.financierBranch}
                    onChange={handleChange}
                    placeholder="Branch name"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Loan Account Number
                  </label>
                  <input
                    type="text"
                    name="loanAccountNumber"
                    value={formData.loanAccountNumber}
                    onChange={handleChange}
                    placeholder="Account number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Previous Claims */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-900 dark:text-gray-100 font-semibold mb-3">
            Previous Claims History
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Any Previous Claims in Last 3 Years?
              </label>
              <select
                name="previousClaims"
                value={formData.previousClaims}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            
            {formData.previousClaims === 'yes' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Previous Claim Details
                </label>
                <textarea
                  name="previousClaimDetails"
                  value={formData.previousClaimDetails}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Provide details of previous claims (year, claim amount, type)"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
          </div>
        </div>

        {/* Remarks */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-900 dark:text-gray-100 font-semibold mb-3">
            Additional Remarks
          </h3>
          <textarea
            name="policyRemarks"
            value={formData.policyRemarks}
            onChange={handleChange}
            rows={3}
            placeholder="Any additional information or special conditions..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onBack}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors flex items-center gap-2"
          >
            <svg className="h-4 w-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Back to Loss Details
          </button>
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
            Next: Vehicle Particulars
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
