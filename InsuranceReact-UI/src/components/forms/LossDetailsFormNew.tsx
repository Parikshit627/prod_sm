import React, { useState } from 'react';
import { AlertTriangle, MapPin, Users, Car, FileWarning } from 'lucide-react';

interface LossDetailsFormNewProps {
  onBack: () => void;
  onNext: () => void;
  showToast: (message: string) => void;
}

export function LossDetailsFormNew({ onBack, onNext, showToast }: LossDetailsFormNewProps) {
  const [formData, setFormData] = useState({
    // Accident Details
    accidentType: 'Collision',
    accidentSeverity: 'Moderate',
    weatherConditions: 'Clear',
    roadConditions: 'Good',
    lightingConditions: 'Daylight',
    
    // Location Details
    exactLocation: '',
    nearestLandmark: '',
    city: '',
    state: '',
    pincode: '',
    
    // Third Party Involvement
    thirdPartyInvolved: 'no',
    thirdPartyVehicleNumber: '',
    thirdPartyDriverName: '',
    thirdPartyContact: '',
    thirdPartyInsurer: '',
    thirdPartyPolicyNumber: '',
    
    // Injury Details
    anyInjuries: 'no',
    injuryType: '',
    injuredPersons: '',
    hospitalName: '',
    
    // Witness Details
    anyWitnesses: 'no',
    witnessName: '',
    witnessContact: '',
    witnessAddress: '',
    
    // Damage Assessment
    visibleDamages: '',
    estimatedDamageExtent: 'Minor',
    airbagDeployed: 'no',
    vehicleTowed: 'no',
    towingAgency: '',
    
    // Additional Information
    trafficViolation: 'no',
    violationDetails: '',
    driverUnderInfluence: 'no',
    additionalRemarks: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    showToast('Loss details saved successfully');
  };

  const handleNext = () => {
    showToast('Proceeding to Policy Details');
    onNext();
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 dark:from-orange-800 dark:to-red-800 p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h2 className="text-white text-2xl font-semibold">Loss Details</h2>
            <p className="text-orange-100 dark:text-orange-200 text-sm mt-1">Comprehensive incident and damage information</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Accident Details */}
        <div className="bg-orange-50 dark:bg-gray-800 p-4 rounded-lg border border-orange-200 dark:border-gray-700">
          <h3 className="text-orange-900 dark:text-orange-300 font-semibold mb-3 flex items-center gap-2">
            <Car className="h-5 w-5" />
            Accident Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Type of Accident *
              </label>
              <select
                name="accidentType"
                value={formData.accidentType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Collision">Collision</option>
                <option value="Rear-end">Rear-end</option>
                <option value="Side-impact">Side-impact</option>
                <option value="Hit-and-run">Hit-and-run</option>
                <option value="Single-vehicle">Single-vehicle</option>
                <option value="Rollover">Rollover</option>
                <option value="Head-on">Head-on</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Accident Severity *
              </label>
              <select
                name="accidentSeverity"
                value={formData.accidentSeverity}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Minor">Minor</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
                <option value="Total Loss">Total Loss</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Weather Conditions *
              </label>
              <select
                name="weatherConditions"
                value={formData.weatherConditions}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Clear">Clear</option>
                <option value="Rain">Rain</option>
                <option value="Fog">Fog</option>
                <option value="Snow">Snow</option>
                <option value="Storm">Storm</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Road Conditions *
              </label>
              <select
                name="roadConditions"
                value={formData.roadConditions}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Good">Good</option>
                <option value="Wet">Wet</option>
                <option value="Icy">Icy</option>
                <option value="Under Construction">Under Construction</option>
                <option value="Poor">Poor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Lighting Conditions *
              </label>
              <select
                name="lightingConditions"
                value={formData.lightingConditions}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Daylight">Daylight</option>
                <option value="Dusk">Dusk</option>
                <option value="Night">Night</option>
                <option value="Street Lights">Street Lights</option>
                <option value="Poor Visibility">Poor Visibility</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location Details */}
        <div className="bg-blue-50 dark:bg-gray-800 p-4 rounded-lg border border-blue-200 dark:border-gray-700">
          <h3 className="text-blue-900 dark:text-blue-300 font-semibold mb-3 flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Exact Location Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Exact Location / Address *
              </label>
              <input
                type="text"
                name="exactLocation"
                value={formData.exactLocation}
                onChange={handleChange}
                placeholder="Street, area, locality"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Nearest Landmark
              </label>
              <input
                type="text"
                name="nearestLandmark"
                value={formData.nearestLandmark}
                onChange={handleChange}
                placeholder="Nearby landmark"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="City name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                State *
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="State name"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Pincode
              </label>
              <input
                type="text"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6-digit pincode"
                maxLength={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Third Party Details */}
        <div className="bg-red-50 dark:bg-gray-800 p-4 rounded-lg border border-red-200 dark:border-gray-700">
          <h3 className="text-red-900 dark:text-red-300 font-semibold mb-3 flex items-center gap-2">
            <Users className="h-5 w-5" />
            Third Party Involvement
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Third Party Involved? *
              </label>
              <select
                name="thirdPartyInvolved"
                value={formData.thirdPartyInvolved}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            
            {formData.thirdPartyInvolved === 'yes' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pl-4 border-l-4 border-red-300 dark:border-red-700">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    TP Vehicle Number *
                  </label>
                  <input
                    type="text"
                    name="thirdPartyVehicleNumber"
                    value={formData.thirdPartyVehicleNumber}
                    onChange={handleChange}
                    placeholder="XX-00-XX-0000"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    TP Driver Name
                  </label>
                  <input
                    type="text"
                    name="thirdPartyDriverName"
                    value={formData.thirdPartyDriverName}
                    onChange={handleChange}
                    placeholder="Enter name"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    TP Contact Number
                  </label>
                  <input
                    type="tel"
                    name="thirdPartyContact"
                    value={formData.thirdPartyContact}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    TP Insurer
                  </label>
                  <input
                    type="text"
                    name="thirdPartyInsurer"
                    value={formData.thirdPartyInsurer}
                    onChange={handleChange}
                    placeholder="Insurance company name"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    TP Policy Number
                  </label>
                  <input
                    type="text"
                    name="thirdPartyPolicyNumber"
                    value={formData.thirdPartyPolicyNumber}
                    onChange={handleChange}
                    placeholder="Policy number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Injury Details */}
        <div className="bg-yellow-50 dark:bg-gray-800 p-4 rounded-lg border border-yellow-200 dark:border-gray-700">
          <h3 className="text-yellow-900 dark:text-yellow-300 font-semibold mb-3 flex items-center gap-2">
            <FileWarning className="h-5 w-5" />
            Injury Details
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Any Injuries? *
              </label>
              <select
                name="anyInjuries"
                value={formData.anyInjuries}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            
            {formData.anyInjuries === 'yes' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-yellow-300 dark:border-yellow-700">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Type of Injury *
                  </label>
                  <select
                    name="injuryType"
                    value={formData.injuryType}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select type</option>
                    <option value="Minor">Minor</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Severe">Severe</option>
                    <option value="Fatal">Fatal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Injured Person(s) *
                  </label>
                  <input
                    type="text"
                    name="injuredPersons"
                    value={formData.injuredPersons}
                    onChange={handleChange}
                    placeholder="Name(s) of injured person(s)"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Hospital Name
                  </label>
                  <input
                    type="text"
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleChange}
                    placeholder="Hospital name and location"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Witness Details */}
        <div className="bg-purple-50 dark:bg-gray-800 p-4 rounded-lg border border-purple-200 dark:border-gray-700">
          <h3 className="text-purple-900 dark:text-purple-300 font-semibold mb-3">
            Witness Information
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Any Witnesses?
              </label>
              <select
                name="anyWitnesses"
                value={formData.anyWitnesses}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            
            {formData.anyWitnesses === 'yes' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-4 border-purple-300 dark:border-purple-700">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Witness Name
                  </label>
                  <input
                    type="text"
                    name="witnessName"
                    value={formData.witnessName}
                    onChange={handleChange}
                    placeholder="Enter witness name"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Witness Contact
                  </label>
                  <input
                    type="tel"
                    name="witnessContact"
                    value={formData.witnessContact}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Witness Address
                  </label>
                  <textarea
                    name="witnessAddress"
                    value={formData.witnessAddress}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Witness address"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Damage Assessment */}
        <div className="bg-green-50 dark:bg-gray-800 p-4 rounded-lg border border-green-200 dark:border-gray-700">
          <h3 className="text-green-900 dark:text-green-300 font-semibold mb-3">
            Initial Damage Assessment
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Visible Damages *
              </label>
              <textarea
                name="visibleDamages"
                value={formData.visibleDamages}
                onChange={handleChange}
                rows={3}
                placeholder="Describe visible damages (e.g., front bumper, headlight, windshield crack)"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Estimated Damage Extent
              </label>
              <select
                name="estimatedDamageExtent"
                value={formData.estimatedDamageExtent}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="Minor">Minor (Cosmetic)</option>
                <option value="Moderate">Moderate (Mechanical)</option>
                <option value="Severe">Severe (Structural)</option>
                <option value="Total Loss">Total Loss</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Airbag Deployed? *
              </label>
              <select
                name="airbagDeployed"
                value={formData.airbagDeployed}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
                <option value="not-applicable">Not Applicable</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Vehicle Towed? *
              </label>
              <select
                name="vehicleTowed"
                value={formData.vehicleTowed}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            {formData.vehicleTowed === 'yes' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Towing Agency Details
                </label>
                <input
                  type="text"
                  name="towingAgency"
                  value={formData.towingAgency}
                  onChange={handleChange}
                  placeholder="Towing agency name and contact"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-900 dark:text-gray-100 font-semibold mb-3">
            Additional Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Traffic Violation Involved? *
              </label>
              <select
                name="trafficViolation"
                value={formData.trafficViolation}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            {formData.trafficViolation === 'yes' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Violation Details
                </label>
                <input
                  type="text"
                  name="violationDetails"
                  value={formData.violationDetails}
                  onChange={handleChange}
                  placeholder="Specify violation"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Driver Under Influence? *
              </label>
              <select
                name="driverUnderInfluence"
                value={formData.driverUnderInfluence}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Additional Remarks
              </label>
              <textarea
                name="additionalRemarks"
                value={formData.additionalRemarks}
                onChange={handleChange}
                rows={3}
                placeholder="Any other relevant information..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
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
            Back to Intimation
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
            Next: Policy Details
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
