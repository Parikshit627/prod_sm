import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { QuillEditor } from '../editors/QuillEditor';
import { FeeModal } from '../modals/FeeModal';
import { Plus, X, Eye, EyeOff, FileText, Download, Save, Send } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface EditorContent {
  observations: string;
  surveyDetails: string;
  notes: string;
  concludingRemarks: string;
}

interface SurveyorData {
  name: string;
  phone: string;
  licence: string;
  signatureUrl: string;
}

interface ConclusionReportProps {
  showToast: (message: string) => void;
}

export function ConclusionReport({ showToast }: ConclusionReportProps) {
  const [content, setContent] = useState<EditorContent>({
    observations: '',
    surveyDetails: '',
    notes: '',
    concludingRemarks: ''
  });

  const [selectedTemplates, setSelectedTemplates] = useState({
    observations: '',
    surveyDetails: '',
    notes: '',
    concludingRemarks: ''
  });

  const [comments, setComments] = useState<string[]>([]);
  const [enclosures, setEnclosures] = useState<string[]>([]);
  const [newComment, setNewComment] = useState('');
  const [newEnclosure, setNewEnclosure] = useState('');
  const [showComments, setShowComments] = useState(true);
  const [showEnclosures, setShowEnclosures] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionDate, setSubmissionDate] = useState('Not submitted');
  const [draftSaved, setDraftSaved] = useState(false);
  const [showFeeModal, setShowFeeModal] = useState(false);
  const [feeDetails, setFeeDetails] = useState(null);
  const [autosaveTimeout, setAutosaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showAutosaveIndicator, setShowAutosaveIndicator] = useState(false);

  const [surveyorData, setSurveyorData] = useState<SurveyorData>({
    name: 'Rajiv Chauhan',
    phone: '9837575722',
    licence: 'SLA-72735',
    signatureUrl: ''
  });

  // Default content matching the original
  const defaultContent: EditorContent = {
    observations: `<p>As per the instructions received by us on dated 21/08/2025 from NATIONAL INSURANCE COMPANY LTD., GCH-DRO-II, DelhiScope Minar, Core -3, 2nd Floor, the undersigned visited the said repairer facility known as M/s Dev Automobile and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on 05/02/2025. Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any. A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss. Preliminary observations are outlined as follows:</p>`,

    surveyDetails: `<p>We have acknowledged only those losses directly attributable to an unforeseen, fortuitous incident.</p><p>Parts not allowed are either undamaged (safe) or inconsistent with the reported cause and nature of the loss.</p><p>The insured's narration regarding the cause of the loss appeared both genuine and reliable.</p><p>We verified the particulars of the R.C., D.L., Policy, and C-Form, and found all documents to be in proper order.</p><p>Claim Sr. No. [1]: As per previous records, only fresh losses are permissible and have been allowed.</p>`,

    notes: `<p>Vehicle Re-inspected by undersigned & photographs of same attached with report.</p><p>If Painting allowed, is as per the guidelines of the insurance and regular market practice.</p><p>Bills of repair/replacement checked & enclosed herewith alongwith receipt.</p><p>The loss faced by insured vehicle was arisen proximately caused by Insured peril.</p><p>None of the exclusions under Insurance found involved.</p><p>Salvage is the property of the insurance co. or depends on the decision of the company.</p>`,

    concludingRemarks: `<p>Thus, based on the foregoing assessment, we recommend that the claim be settled—subject to your final approval and indemnity in strict accordance with the terms and conditions of the policy. This report is issued without prejudice or bias. We reserve the right to amend or correct any unintentional errors or omissions.</p>`
  };

  // Template content for different vehicle types
  const templates = {
    'private-vehicle': {
      observations: `<p><strong>Private Vehicle Assessment:</strong> The vehicle was inspected thoroughly, and all damages appear consistent with the reported incident. Recommended repair methodology follows standard industry practices for private vehicles.</p><p>No signs of previous damage or wear beyond normal usage were observed.</p>`,
      surveyDetails: `<p><strong>Private Vehicle Assessment:</strong> All documents verified and found to be in order. Damage assessment completed with standard repair procedures recommended for private vehicle usage.</p><p>Vehicle usage appears to be consistent with private use as declared.</p>`,
      notes: `<p><strong>Private Vehicle Assessment:</strong> Standard notes apply for private vehicle assessment. All procedures followed as per company guidelines for private vehicle claims.</p><p>Owner cooperation was satisfactory throughout the assessment process.</p>`,
      concludingRemarks: `<p><strong>Private Vehicle Assessment:</strong> Based on the assessment, we recommend proceeding with standard repair procedures as outlined in the estimate. The claim appears legitimate and within policy coverage for private vehicle usage.</p>`
    },
    'commercial-vehicle': {
      observations: `<p><strong>Commercial Vehicle Assessment:</strong> Commercial vehicle inspection completed. Special attention given to commercial usage factors and wear-and-tear considerations.</p><p>Vehicle shows signs of heavy usage consistent with commercial operations.</p>`,
      surveyDetails: `<p><strong>Commercial Vehicle Assessment:</strong> Additional verification completed for commercial registration and usage documentation. Special commercial vehicle protocols followed during assessment.</p><p>Vehicle documents confirm commercial registration and usage.</p>`,
      notes: `<p><strong>Commercial Vehicle Assessment:</strong> Commercial vehicle specific notes applied. Higher wear-and-tear factors considered in assessment due to commercial usage patterns.</p><p>Commercial vehicle depreciation factors applied as per company policy.</p>`,
      concludingRemarks: `<p><strong>Commercial Vehicle Assessment:</strong> Recommendation includes commercial vehicle specific considerations and depreciation factors. Repair assessment accounts for commercial usage patterns and wear expectations.</p>`
    },
    'total-loss': {
      observations: `<p><strong>Total Loss Assessment:</strong> Vehicle damage exceeds 75% of pre-accident value. Extensive damage to structural components observed including chassis deformation.</p><p>Repair cost assessment indicates economic total loss condition.</p>`,
      surveyDetails: `<p><strong>Total Loss Assessment:</strong> Vehicle valuation completed based on current market value. Salvage value assessment included in total loss calculation.</p><p>All necessary documentation for total loss processing verified.</p>`,
      notes: `<p><strong>Total Loss Assessment:</strong> Total loss declaration recommended based on economic repair assessment. Salvage procedures to be followed as per company policy for total loss cases.</p><p>Salvage value has been accounted for in the settlement calculation.</p>`,
      concludingRemarks: `<p><strong>Total Loss Assessment:</strong> Based on extensive damage assessment and economic evaluation, we recommend declaring this vehicle as a total loss. Settlement should be processed as per total loss guidelines with salvage consideration.</p>`
    },
    'no-claim': {
      observations: `<p><strong>No Claim Assessment:</strong> Damage assessment reveals inconsistencies with reported incident. Further investigation recommended before claim processing.</p><p>Evidence suggests possible misrepresentation of incident circumstances.</p>`,
      surveyDetails: `<p><strong>No Claim Assessment:</strong> Documentation review reveals discrepancies between reported incident and physical evidence. Additional verification required before claim approval.</p><p>Timeline inconsistencies noted in incident reporting.</p>`,
      notes: `<p><strong>No Claim Assessment:</strong> Claim appears questionable based on initial assessment. Recommend further investigation and possibly engaging special investigation unit.</p><p>Policyholder cooperation during assessment was limited.</p>`,
      concludingRemarks: `<p><strong>No Claim Assessment:</strong> Based on initial findings and inconsistencies observed, we recommend further investigation before proceeding with claim settlement. Engagement of special investigation unit may be warranted.</p>`
    }
  };

  // Initialize with default content and simulate vehicle type from database
  useEffect(() => {
    const vehicleTypeFromDB = "private-vehicle"; // This would come from your database

    if (templates[vehicleTypeFromDB as keyof typeof templates]) {
      const template = templates[vehicleTypeFromDB as keyof typeof templates];
      setContent(template);
      setSelectedTemplates({
        observations: vehicleTypeFromDB,
        surveyDetails: vehicleTypeFromDB,
        notes: vehicleTypeFromDB,
        concludingRemarks: vehicleTypeFromDB
      });
    } else {
      setContent(defaultContent);
    }

    // Simulate API calls
    fetchSurveyorData();
    fetchComments();
    fetchEnclosures();
  }, []);

  // Simulate API call to fetch surveyor data
  const fetchSurveyorData = () => {
    setTimeout(() => {
      setSurveyorData({
        name: "Rajiv Chauhan",
        licence: "SLA-72735",
        phone: "9837575722",
        signatureUrl: "https://via.placeholder.com/200x80/FFFFFF/007bff?text=Signature+Image"
      });
    }, 500);
  };

  // Simulate API call to fetch comments
  const fetchComments = () => {
    setTimeout(() => {
      setComments([
        "Initial assessment completed",
        "Photos need to be verified",
        "Client requested additional details"
      ]);
    }, 800);
  };

  // Simulate API call to fetch enclosures
  const fetchEnclosures = () => {
    setTimeout(() => {
      setEnclosures([
        "Vehicle Inspection Report",
        "Damage Assessment Photos",
        "Repair Estimate",
        "Policy Document Copy",
        "Claim Form"
      ]);
    }, 800);
  };

  // Auto-save functionality
  const triggerAutosave = () => {
    if (autosaveTimeout) {
      clearTimeout(autosaveTimeout);
    }

    const timeout = setTimeout(() => {
      saveData();
      setShowAutosaveIndicator(true);
      setTimeout(() => setShowAutosaveIndicator(false), 2000);
    }, 3000);

    setAutosaveTimeout(timeout);
  };

  const handleContentChange = (field: keyof EditorContent, value: string) => {
    setContent(prev => ({ ...prev, [field]: value }));
    triggerAutosave();
  };

  const applyTemplate = (section: keyof EditorContent, templateName: string) => {
    if (templates[templateName as keyof typeof templates]) {
      const template = templates[templateName as keyof typeof templates];
      setContent(prev => ({ ...prev, [section]: template[section] }));
      setSelectedTemplates(prev => ({ ...prev, [section]: templateName }));
      showToast(`${templateName.replace('-', ' ')} template applied successfully`);
      triggerAutosave();
    }
  };

  const saveData = () => {
    const formData = {
      observations: content.observations,
      surveyDetails: content.surveyDetails,
      notes: content.notes,
      concludingRemarks: content.concludingRemarks,
      comments,
      enclosures,
      selectedTemplates
    };

    setDraftSaved(true);
    console.log('Data saved:', formData);
  };

  const addComment = () => {
    if (newComment.trim()) {
      setComments(prev => [...prev, newComment.trim()]);
      setNewComment('');
      triggerAutosave();
    }
  };

  const removeComment = (index: number) => {
    setComments(prev => prev.filter((_, i) => i !== index));
    triggerAutosave();
  };

  const addEnclosure = () => {
    if (newEnclosure.trim()) {
      setEnclosures(prev => [...prev, newEnclosure.trim()]);
      setNewEnclosure('');
      triggerAutosave();
    }
  };

  const removeEnclosure = (index: number) => {
    setEnclosures(prev => prev.filter((_, i) => i !== index));
    triggerAutosave();
  };

  const handleFinalSubmit = () => {
    // Validation check
    const missingFields = [];
    if (content.observations.replace(/<[^>]*>/g, '').trim().length < 10) missingFields.push('Observations');
    if (content.surveyDetails.replace(/<[^>]*>/g, '').trim().length < 10) missingFields.push('Survey Details');
    if (content.notes.replace(/<[^>]*>/g, '').trim().length < 10) missingFields.push('Notes');
    if (content.concludingRemarks.replace(/<[^>]*>/g, '').trim().length < 10) missingFields.push('Concluding Remarks');

    if (missingFields.length > 0) {
      showToast(`Please complete the following fields: ${missingFields.join(', ')}`);
      return;
    }

    setShowFeeModal(true);
  };

  const handleFeeConfirm = (feeData: any) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    const formattedTime = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    });

    setSubmissionDate(`${formattedDate} ${formattedTime}`);
    setIsSubmitted(true);
    setFeeDetails(feeData);
    showToast('Survey submitted successfully!');

    const jasperData = {
      ...content,
      surveyorName: surveyorData.name,
      surveyorLicence: surveyorData.licence,
      submissionDate: formattedDate,
      submissionTime: formattedTime,
      comments,
      enclosures,
      feeDetails: feeData
    };

    console.log('Data for Jasper report:', jasperData);
  };

  const getStatusText = (text: string) => {
    const plainText = text.replace(/<[^>]*>/g, '').trim();
    return plainText.length > 10 ? '✓ Complete' : '✗ Incomplete';
  };

  const getStatusClass = (text: string) => {
    const plainText = text.replace(/<[^>]*>/g, '').trim();
    return plainText.length > 10 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="conclusion-page-container" style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif' }}>
      {/* Autosave Indicator */}
      {showAutosaveIndicator && (
        <div className="fixed bottom-5 right-5 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          Autosaved successfully
        </div>
      )}

      {/* Fee Modal */}
      <FeeModal
        isOpen={showFeeModal}
        onClose={() => setShowFeeModal(false)}
        onConfirm={handleFeeConfirm}
      />

      <div className="flex max-w-full gap-5 p-5">
        {/* Main Content Area */}
        <div className="flex-1 min-w-0 bg-white dark:bg-gray-900 rounded shadow-lg">
          {/* Header Area */}
          <div className="relative p-10">
            {/* Top Save Button */}
            <Button
              onClick={saveData}
              variant="outline"
              size="sm"
              className="absolute top-5 right-10 gap-2"
            >
              <Save className="h-4 w-4" />
              Save Draft
            </Button>

            {/* Editor Sections */}
            <div className="space-y-6 mt-12">
              {/* Observations */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-semibold text-gray-800 dark:text-gray-200 text-sm">
                    OBSERVATION & FINDINGS
                  </label>
                  <select
                    value={selectedTemplates.observations}
                    onChange={(e) => applyTemplate('observations', e.target.value)}
                    className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select Template</option>
                    <option value="private-vehicle">Private Vehicle</option>
                    <option value="commercial-vehicle">Commercial Vehicle</option>
                    <option value="total-loss">Total Loss</option>
                    <option value="no-claim">No Claim</option>
                  </select>
                </div>
                <QuillEditor
                  value={content.observations}
                  onChange={(value) => handleContentChange('observations', value)}
                  minHeight="120px"
                />
              </div>

              {/* Survey Details */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-semibold text-gray-800 dark:text-gray-200 text-sm">
                    SURVEY / INSPECTION DETAILS
                  </label>
                  <select
                    value={selectedTemplates.surveyDetails}
                    onChange={(e) => applyTemplate('surveyDetails', e.target.value)}
                    className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select Template</option>
                    <option value="private-vehicle">Private Vehicle</option>
                    <option value="commercial-vehicle">Commercial Vehicle</option>
                    <option value="total-loss">Total Loss</option>
                    <option value="no-claim">No Claim</option>
                  </select>
                </div>
                <QuillEditor
                  value={content.surveyDetails}
                  onChange={(value) => handleContentChange('surveyDetails', value)}
                  minHeight="120px"
                />
              </div>

              {/* Notes */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-semibold text-gray-800 dark:text-gray-200 text-sm">
                    NOTES
                  </label>
                  <select
                    value={selectedTemplates.notes}
                    onChange={(e) => applyTemplate('notes', e.target.value)}
                    className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select Template</option>
                    <option value="private-vehicle">Private Vehicle</option>
                    <option value="commercial-vehicle">Commercial Vehicle</option>
                    <option value="total-loss">Total Loss</option>
                    <option value="no-claim">No Claim</option>
                  </select>
                </div>
                <QuillEditor
                  value={content.notes}
                  onChange={(value) => handleContentChange('notes', value)}
                  minHeight="120px"
                />
              </div>

              {/* Concluding Remarks */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block font-semibold text-gray-800 dark:text-gray-200 text-sm">
                    CONCLUDING REMARKS
                  </label>
                  <select
                    value={selectedTemplates.concludingRemarks}
                    onChange={(e) => applyTemplate('concludingRemarks', e.target.value)}
                    className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select Template</option>
                    <option value="private-vehicle">Private Vehicle</option>
                    <option value="commercial-vehicle">Commercial Vehicle</option>
                    <option value="total-loss">Total Loss</option>
                    <option value="no-claim">No Claim</option>
                  </select>
                </div>
                <QuillEditor
                  value={content.concludingRemarks}
                  onChange={(value) => handleContentChange('concludingRemarks', value)}
                  minHeight="120px"
                />
              </div>
            </div>

            {/* Surveyor Details */}
            <div className="flex justify-between items-start mt-8 pt-5 border-t border-gray-200 dark:border-gray-700">
              <div>
                <div className="font-semibold mb-3 text-gray-800 dark:text-gray-200">With Regards</div>
                <div className="space-y-1 text-sm text-gray-900 dark:text-gray-100">
                  <div>{surveyorData.name}</div>
                  <div>{surveyorData.phone}</div>
                  <div>{surveyorData.licence}</div>
                  <div className="text-gray-600 dark:text-gray-400 italic mt-2 text-xs">
                    For ABC Insurance surveyors and loss assessor
                  </div>
                </div>
              </div>

              <div className="text-center min-w-[200px]">
                <div className="h-20 border border-gray-300 dark:border-gray-600 rounded mb-2 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
                  {surveyorData.signatureUrl ? (
                    <img
                      src={surveyorData.signatureUrl}
                      alt="Surveyor Signature"
                      className="max-h-20 max-w-full"
                    />
                  ) : (
                    <span className="text-gray-500 dark:text-gray-400 italic text-sm">
                      Signature will be loaded from API
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300">Surveyor Signature</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center mt-8 pt-5 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleFinalSubmit}
                  disabled={isSubmitted}
                  className={`${isSubmitted ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}
                >
                  {isSubmitted ? 'Submitted' : 'Final Submit'}
                </Button>
                <span className={`px-3 py-2 border rounded text-sm ${isSubmitted ? 'bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700' : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'}`}>
                  {submissionDate}
                </span>
              </div>
              <Button
                onClick={saveData}
                variant="outline"
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Save Draft
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-[300px] space-y-5">
          {/* Comments Section */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm">COMMENTS</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowComments(!showComments)}
                  className="text-xs"
                >
                  {showComments ? 'Hide' : 'Show'}
                </Button>
              </div>
            </CardHeader>
            {showComments && (
              <CardContent className="space-y-3">
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {comments.map((comment, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded border-l-4 border-blue-500">
                      <span className="text-sm flex-1 text-gray-900 dark:text-gray-100">{comment}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeComment(index)}
                        className="h-6 w-6 p-0 hover:bg-red-100 dark:hover:bg-red-900"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add new comment"
                    onKeyPress={(e) => e.key === 'Enter' && addComment()}
                    className="text-sm"
                  />
                  <Button onClick={addComment} size="sm" className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Enclosures Section */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm">ENCLOSURES</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowEnclosures(!showEnclosures)}
                  className="text-xs"
                >
                  {showEnclosures ? 'Hide' : 'Show'}
                </Button>
              </div>
            </CardHeader>
            {showEnclosures && (
              <CardContent className="space-y-3">
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {enclosures.map((enclosure, index) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded border-l-4 border-blue-500">
                      <span className="text-sm flex-1 text-gray-900 dark:text-gray-100">{enclosure}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEnclosure(index)}
                        className="h-6 w-6 p-0 hover:bg-red-100 dark:hover:bg-red-900"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newEnclosure}
                    onChange={(e) => setNewEnclosure(e.target.value)}
                    placeholder="Add new enclosure"
                    onKeyPress={(e) => e.key === 'Enter' && addEnclosure()}
                    className="text-sm"
                  />
                  <Button onClick={addEnclosure} size="sm" className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Document Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Document Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 p-3 bg-blue-50 dark:bg-blue-950 rounded">
                {[
                  { label: "Survey conducted:", status: true },
                  { label: "PI/NCB Checked:", status: true },
                  { label: "RC/DL Checked:", status: true },
                  { label: "Documents collected:", status: true },
                  { label: "ILA Sent:", status: true },
                  { label: "Bill Received:", status: true },
                  { label: "RI Done:", status: true },
                  { label: "Consent Taken:", status: true }
                ].map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">✓ Complete</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">Observations:</span>
                  <span className={`font-semibold ${getStatusClass(content.observations)}`}>
                    {getStatusText(content.observations)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">Survey Details:</span>
                  <span className={`font-semibold ${getStatusClass(content.surveyDetails)}`}>
                    {getStatusText(content.surveyDetails)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">Notes:</span>
                  <span className={`font-semibold ${getStatusClass(content.notes)}`}>
                    {getStatusText(content.notes)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">Concluding Remarks:</span>
                  <span className={`font-semibold ${getStatusClass(content.concludingRemarks)}`}>
                    {getStatusText(content.concludingRemarks)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                size="sm"
                onClick={saveData}
              >
                <Save className="h-4 w-4" />
                Save & Continue Later
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                size="sm"
                onClick={() => showToast('Preview functionality will be implemented')}
              >
                <Eye className="h-4 w-4" />
                Preview Report
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                size="sm"
                onClick={() => showToast('PDF export functionality will be implemented')}
              >
                <Download className="h-4 w-4" />
                Export to PDF
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}