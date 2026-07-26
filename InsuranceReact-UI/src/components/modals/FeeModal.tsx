import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { X } from 'lucide-react';

interface FeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (feeData: FeeData) => void;
}

interface FeeData {
  professionalFees: number;
  photosCharges: number;
  conveyanceCharges: number;
  otherCharges: number;
  totalAmount: number;
  alarmConfirmed: boolean;
}

export function FeeModal({ isOpen, onClose, onConfirm }: FeeModalProps) {
  const [feeData, setFeeData] = useState<FeeData>({
    professionalFees: 0,
    photosCharges: 0,
    conveyanceCharges: 0,
    otherCharges: 0,
    totalAmount: 0,
    alarmConfirmed: false
  });

  // Calculate total when fee inputs change
  useEffect(() => {
    const total = feeData.professionalFees + feeData.photosCharges + feeData.conveyanceCharges + feeData.otherCharges;
    setFeeData(prev => ({ ...prev, totalAmount: total }));
  }, [feeData.professionalFees, feeData.photosCharges, feeData.conveyanceCharges, feeData.otherCharges]);

  const handleInputChange = (field: keyof FeeData, value: number | boolean) => {
    setFeeData(prev => ({ ...prev, [field]: value }));
  };

  const handleConfirm = () => {
    onConfirm(feeData);
    onClose();
    // Reset form
    setFeeData({
      professionalFees: 0,
      photosCharges: 0,
      conveyanceCharges: 0,
      otherCharges: 0,
      totalAmount: 0,
      alarmConfirmed: false
    });
  };

  const handleCancel = () => {
    onClose();
    // Reset form
    setFeeData({
      professionalFees: 0,
      photosCharges: 0,
      conveyanceCharges: 0,
      otherCharges: 0,
      totalAmount: 0,
      alarmConfirmed: false
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Fee Bill Details</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Professional Fees (₹)
            </label>
            <Input
              type="number"
              value={feeData.professionalFees || ''}
              onChange={(e) => handleInputChange('professionalFees', parseFloat(e.target.value) || 0)}
              placeholder="Enter amount"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Photos Charges (₹)
            </label>
            <Input
              type="number"
              value={feeData.photosCharges || ''}
              onChange={(e) => handleInputChange('photosCharges', parseFloat(e.target.value) || 0)}
              placeholder="Enter amount"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Conveyance Charges (₹)
            </label>
            <Input
              type="number"
              value={feeData.conveyanceCharges || ''}
              onChange={(e) => handleInputChange('conveyanceCharges', parseFloat(e.target.value) || 0)}
              placeholder="Enter amount"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Other Charges (₹)
            </label>
            <Input
              type="number"
              value={feeData.otherCharges || ''}
              onChange={(e) => handleInputChange('otherCharges', parseFloat(e.target.value) || 0)}
              placeholder="Enter amount"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Total Amount (₹)
            </label>
            <Input
              type="number"
              value={feeData.totalAmount.toFixed(2)}
              readOnly
              placeholder="Auto-calculated"
              className="w-full bg-gray-50 dark:bg-gray-800"
            />
          </div>

          <div className="flex items-start space-x-3 pt-4">
            <input
              type="checkbox"
              id="alarm-checkbox"
              checked={feeData.alarmConfirmed}
              onChange={(e) => handleInputChange('alarmConfirmed', e.target.checked)}
              className="mt-0.5 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label
              htmlFor="alarm-checkbox"
              className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-5"
            >
              I confirm that all details are correct and there are no alarms in the claim
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!feeData.alarmConfirmed}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Confirm Submission
          </Button>
        </div>
      </div>
    </div>
  );
}