import React, { useState } from 'react';
import { Car, Calendar, Gauge, Cog, FileText, Wrench } from 'lucide-react';

interface VehicleParticularsFormNewProps {
  onBack: () => void;
  onNext: () => void;
  showToast: (message: string) => void;
}

export function VehicleParticularsFormNew({ onBack, onNext, showToast }: VehicleParticularsFormNewProps) {
  const [formData, setFormData] = useState({
    // Registration Details
    registrationNumber: '',
    registrationDate: '',
    registrationAuthority: '',
    chassisNumber: '',
    engineNumber: '',
    
    // Vehicle Identification
    make: '',
    model: '',
    variant: '',
    yearOfManufacture: '',
    color: '',
    vehicleType: 'Private Car',
    bodyType: 'Sedan',
    
    // Technical Specifications
    cubicCapacity: '',
    seatingCapacity: '',
    fuelType: 'Petrol',
    transmissionType: 'Manual',
    gvw: '',
    unladenWeight: '',
    
    // Current Status
    currentOdometer: '',
    vehicleCondition: 'Good',
    preAccidentValue: '',
    modifications: 'no',
    modificationDetails: '',
    
    // Fitness & Documents
    fitnessValid: 'yes',
    fitnessCertNumber: '',
    fitnessExpiryDate: '',
    taxPaidUpto: '',
    pucValid: 'yes',
    pucExpiryDate: '',
    
    // Previous History
    previousOwners: '0',
    accidentHistory: 'no',
    previousAccidentDetails: '',
    
    // Additional Equipment
    cngLpgKit: 'no',
    kitApprovalNumber: '',
    accessories: '',
    
    // Remarks
    vehicleRemarks: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    showToast('Vehicle particulars saved successfully');
  };

  const handleNext = () => {
    showToast('Proceeding to Driver Particulars');
    onNext();
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-800 dark:to-cyan-800 p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <Car className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-white text-2xl font-semibold">Vehicle Particulars</h2>
            <p className="text-blue-100 dark:text-blue-200 text-sm mt-1">Complete vehicle specifications and documentation</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Registration Details */}
        <div className="bg-blue-50 dark:bg-gray-800 p-4 rounded-lg border border-blue-200 dark:border-gray-700">
          <h3 className="text-blue-900 dark:text-blue-300 font-semibold mb-3 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Registration Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Registration Number *
              </label>
              <input
                type="text"
                name="registrationNumber"
                value={formData.registrationNumber}
                onChange={handleChange}
                placeholder="XX-00-XX-0000"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Registration Date *
              </label>
              <input
                type="date"
                name="registrationDate"
                value={formData.registrationDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                RTO / Registration Authority *
              </label>
              <input
                type="text"
                name="registrationAuthority"
                value={formData.registrationAuthority}
                onChange={handleChange}
                placeholder="RTO office name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Chassis Number *
              </label>
              <input
                type="text"
                name="chassisNumber"
                value={formData.chassisNumber}
                onChange={handleChange}
                placeholder="17-character chassis number"
                maxLength={17}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Engine Number *
              </label>
              <input
                type="text"
                name="engineNumber"
                value={formData.engineNumber}
                onChange={handleChange}
                placeholder="Engine number"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 uppercase"
              />
            </div>
          </div>
        </div>

        {/* Vehicle Identification */}
        <div className="bg-cyan-50 dark:bg-gray-800 p-4 rounded-lg border border-cyan-200 dark:border-gray-700">
          <h3 className="text-cyan-900 dark:text-cyan-300 font-semibold mb-3 flex items-center gap-2">
            <Car className="h-5 w-5" />
            Vehicle Identification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Make / Manufacturer *
              </label>
              <input
                type="text"
                name="make"
                value={formData.make}
                onChange={handleChange}
                placeholder="e.g., Maruti Suzuki, Hyundai"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Model *
              </label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="e.g., Swift, i20"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Variant
              </label>
              <input
                type="text"
                name="variant"
                value={formData.variant}
                onChange={handleChange}
                placeholder="e.g., VXI, Asta"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Year of Manufacture *
              </label>
              <input
                type="number"
                name="yearOfManufacture"
                value={formData.yearOfManufacture}
                onChange={handleChange}
                placeholder="YYYY"
                min="1900"
                max={new Date().getFullYear() + 1}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Color *
              </label>
              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="Vehicle color"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Type *
              </label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Private Car">Private Car</option>
                <option value="Two Wheeler">Two Wheeler</option>
                <option value="Commercial Vehicle">Commercial Vehicle</option>
                <option value="Passenger Vehicle">Passenger Vehicle</option>
                <option value="Goods Vehicle">Goods Vehicle</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Body Type *
              </label>
              <select
                name="bodyType"
                value={formData.bodyType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Sedan">Sedan</option>
                <option value="Hatchback">Hatchback</option>
                <option value="SUV">SUV</option>
                <option value="MUV">MUV</option>
                <option value="Coupe">Coupe</option>
                <option value="Convertible">Convertible</option>
                <option value="Pickup">Pickup Truck</option>
              </select>
            </div>
          </div>
        </div>

        {/* Technical Specifications */}
        <div className="bg-green-50 dark:bg-gray-800 p-4 rounded-lg border border-green-200 dark:border-gray-700">
          <h3 className="text-green-900 dark:text-green-300 font-semibold mb-3 flex items-center gap-2">
            <Cog className="h-5 w-5" />
            Technical Specifications
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Cubic Capacity (cc) *
              </label>
              <input
                type="number"
                name="cubicCapacity"
                value={formData.cubicCapacity}
                onChange={handleChange}
                placeholder="e.g., 1200"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Seating Capacity *
              </label>
              <input
                type="number"
                name="seatingCapacity"
                value={formData.seatingCapacity}
                onChange={handleChange}
                placeholder="e.g., 5"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Fuel Type *
              </label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="LPG">LPG</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Transmission Type *
              </label>
              <select
                name="transmissionType"
                value={formData.transmissionType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
                <option value="AMT">AMT</option>
                <option value="CVT">CVT</option>
                <option value="DCT">DCT</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                GVW (Gross Vehicle Weight) kg
              </label>
              <input
                type="number"
                name="gvw"
                value={formData.gvw}
                onChange={handleChange}
                placeholder="e.g., 1500"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Unladen Weight (kg)
              </label>
              <input
                type="number"
                name="unladenWeight"
                value={formData.unladenWeight}
                onChange={handleChange}
                placeholder="e.g., 1100"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Current Status */}
        <div className="bg-yellow-50 dark:bg-gray-800 p-4 rounded-lg border border-yellow-200 dark:border-gray-700">
          <h3 className="text-yellow-900 dark:text-yellow-300 font-semibold mb-3 flex items-center gap-2">
            <Gauge className="h-5 w-5" />
            Current Status & Condition
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Current Odometer Reading (km) *
              </label>
              <input
                type="number"
                name="currentOdometer"
                value={formData.currentOdometer}
                onChange={handleChange}
                placeholder="e.g., 45000"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Condition *
              </label>
              <select
                name="vehicleCondition"
                value={formData.vehicleCondition}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Pre-Accident Value
              </label>
              <input
                type="number"
                name="preAccidentValue"
                value={formData.preAccidentValue}
                onChange={handleChange}
                placeholder="₹ 0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Any Modifications? *
              </label>
              <select
                name="modifications"
                value={formData.modifications}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            {formData.modifications === 'yes' && (
              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Modification Details
                </label>
                <textarea
                  name="modificationDetails"
                  value={formData.modificationDetails}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Describe modifications (e.g., alloy wheels, body kit, audio system)"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
          </div>
        </div>

        {/* Fitness & Documents */}
        <div className="bg-purple-50 dark:bg-gray-800 p-4 rounded-lg border border-purple-200 dark:border-gray-700">
          <h3 className="text-purple-900 dark:text-purple-300 font-semibold mb-3 flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Fitness & Document Validity
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Fitness Certificate Valid? *
              </label>
              <select
                name="fitnessValid"
                value={formData.fitnessValid}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="not-applicable">Not Applicable</option>
              </select>
            </div>
            {formData.fitnessValid === 'yes' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Fitness Certificate Number
                  </label>
                  <input
                    type="text"
                    name="fitnessCertNumber"
                    value={formData.fitnessCertNumber}
                    onChange={handleChange}
                    placeholder="Certificate number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Fitness Expiry Date
                  </label>
                  <input
                    type="date"
                    name="fitnessExpiryDate"
                    value={formData.fitnessExpiryDate}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Road Tax Paid Upto
              </label>
              <input
                type="date"
                name="taxPaidUpto"
                value={formData.taxPaidUpto}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                PUC Valid? *
              </label>
              <select
                name="pucValid"
                value={formData.pucValid}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            {formData.pucValid === 'yes' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  PUC Expiry Date
                </label>
                <input
                  type="date"
                  name="pucExpiryDate"
                  value={formData.pucExpiryDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
          </div>
        </div>

        {/* Previous History */}
        <div className="bg-red-50 dark:bg-gray-800 p-4 rounded-lg border border-red-200 dark:border-gray-700">
          <h3 className="text-red-900 dark:text-red-300 font-semibold mb-3 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Previous History
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Number of Previous Owners
              </label>
              <input
                type="number"
                name="previousOwners"
                value={formData.previousOwners}
                onChange={handleChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Previous Accident History?
              </label>
              <select
                name="accidentHistory"
                value={formData.accidentHistory}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            {formData.accidentHistory === 'yes' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Previous Accident Details
                </label>
                <textarea
                  name="previousAccidentDetails"
                  value={formData.previousAccidentDetails}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Describe previous accidents and repairs"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
          </div>
        </div>

        {/* Additional Equipment */}
        <div className="bg-indigo-50 dark:bg-gray-800 p-4 rounded-lg border border-indigo-200 dark:border-gray-700">
          <h3 className="text-indigo-900 dark:text-indigo-300 font-semibold mb-3">
            Additional Equipment & Accessories
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                CNG / LPG Kit Installed?
              </label>
              <select
                name="cngLpgKit"
                value={formData.cngLpgKit}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            {formData.cngLpgKit === 'yes' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Kit Approval Number
                </label>
                <input
                  type="text"
                  name="kitApprovalNumber"
                  value={formData.kitApprovalNumber}
                  onChange={handleChange}
                  placeholder="Approval certificate number"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Accessories Fitted
              </label>
              <textarea
                name="accessories"
                value={formData.accessories}
                onChange={handleChange}
                rows={2}
                placeholder="List accessories (e.g., GPS, dash cam, music system, seat covers)"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Remarks */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-900 dark:text-gray-100 font-semibold mb-3">
            Additional Remarks
          </h3>
          <textarea
            name="vehicleRemarks"
            value={formData.vehicleRemarks}
            onChange={handleChange}
            rows={3}
            placeholder="Any other relevant vehicle information..."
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
            Back to Policy Details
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
            Next: Driver Particulars
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
