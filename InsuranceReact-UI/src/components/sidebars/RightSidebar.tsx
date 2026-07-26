import { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Download, Save, Edit } from 'lucide-react';

interface Comment {
  text: string;
  timestamp: string;
}

// Mock data from API
const branches = ['HO-Rohini', 'BO-Jaipur', 'BO-Lucknow', 'BO-Mumbai', 'BO-Bangalore', 'BO-Chennai'];
const surveyors = ['Rajiv Chauhan', 'Arun Shokhand', 'Sanjay Kumar', 'Priya Sharma', 'Amit Verma'];
const backOfficers = ['N. Nagwan', 'Ashu Nehniwal', 'Rachit Kumar', 'Kavita Singh', 'Rohit Desai'];

export function RightSidebar() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);

  // Handle input trimming on paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text/plain').trim();
    const target = e.target as HTMLInputElement;
    target.value = pastedText;
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      setComments([...comments, { text: newComment, timestamp }]);
      setNewComment('');
    }
  };

  const handleDownloadTemplate = () => {
    // Transposed CSV Template (Vertical format)
    const csvContent = `Field,Value
Department,Motor
Survey Type,Final Survey
Date of Intimation,02/10/2025
Date of Loss,28/09/2025
Place of Loss,BARAUT (BAGHPAT)
Vehicle Reg No,UP-17AT-9291
Policy Start,01/10/2024
Policy Time,00:00
Policy End,30/09/2025
Policy No,POL2024987654
Claim No,CLM2024567890
Temp Ref No,TMP2024445566
Insurer,UIIC
Insurer Name,United India Insurance Company Limited
Insured Name,Rajesh Kumar Sharma
Mobile No,9837575722
Email,rajesh.sharma@gmail.com
Estimated Amount,52500.00
Provisional Amount,35000.00
Workshop Name,Modern Auto Repair Workshop
Workshop Mobile,9988776655
Workshop Email,modernauto@gmail.com`;

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'claim_intimation_template.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full lg:w-72 xl:w-80 flex-shrink-0 space-y-4 lg:space-y-6">
      {/* Branch & Surveyor Information */}
      <div className="bg-white rounded-lg shadow-lg border-2 border-gray-200 p-3 lg:p-4">
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="branch">Branch</Label>
            <Select defaultValue="select">
              <SelectTrigger className="w-full border-2 border-blue-800 bg-blue-800 text-white hover:bg-blue-900 transition-colors">
                <SelectValue placeholder="Select Branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="select">Select Branch</SelectItem>
                {branches.map((branch) => (
                  <SelectItem key={branch} value={branch.toLowerCase().replace(/\s+/g, '-')}>
                    {branch}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="surveyorName">Surveyor Name</Label>
            <Select defaultValue="select">
              <SelectTrigger className="w-full border-2 border-teal-600 bg-teal-100 text-teal-900 hover:border-teal-700 transition-colors">
                <SelectValue placeholder="Select Surveyor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="select">Select Surveyor</SelectItem>
                {surveyors.map((surveyor) => (
                  <SelectItem key={surveyor} value={surveyor.toLowerCase().replace(/\s+/g, '-')}>
                    {surveyor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="surveyorMobile1">Surveyor Mobile</Label>
            <Input
              id="surveyorMobile1"
              placeholder="e.g., 9876543210"
              className="border-2 border-gray-400 bg-gray-200 text-gray-900 placeholder:text-gray-500 hover:border-gray-500 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="surveyorEmail">Surveyor Email</Label>
            <Input
              id="surveyorEmail"
              type="email"
              placeholder="e.g., surveyor@example.com"
              className="border-2 border-gray-400 bg-gray-200 text-gray-900 placeholder:text-gray-500 hover:border-gray-500 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="backOfficer">Back Officer</Label>
            <Select defaultValue="select">
              <SelectTrigger className="w-full border-2 border-teal-600 bg-teal-100 text-teal-900 hover:border-teal-700 transition-colors">
                <SelectValue placeholder="Select Back Officer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="select">Select Back Officer</SelectItem>
                {backOfficers.map((officer) => (
                  <SelectItem key={officer} value={officer.toLowerCase().replace(/\s+/g, '-')}>
                    {officer}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="backOfficerMobile1">Back Officer Mobile</Label>
            <Input
              id="backOfficerMobile1"
              placeholder="e.g., 9988776655"
              className="border-2 border-gray-400 bg-gray-200 text-gray-900 placeholder:text-gray-500 hover:border-gray-500 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="backOfficerEmail">Back Officer Email</Label>
            <Input
              id="backOfficerEmail"
              type="email"
              placeholder="e.g., officer@example.com"
              className="border-2 border-gray-400 bg-gray-200 text-gray-900 placeholder:text-gray-500 hover:border-gray-500 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          {/* Save/Edit Buttons */}
          <div className="pt-2 flex gap-2">
            {isEditMode ? (
              <Button
                type="button"
                onClick={() => setIsEditMode(false)}
                className="flex-1 bg-green-800 hover:bg-green-900 text-white transition-all shadow-md hover:shadow-lg"
              >
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => setIsEditMode(true)}
                className="flex-1 bg-blue-800 hover:bg-blue-900 text-white transition-all shadow-md hover:shadow-lg"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="bg-white rounded-lg shadow-lg border-2 border-gray-200 p-3 lg:p-4">
        <h3 className="mb-4">Comments</h3>

        <div className="space-y-3">
          <Textarea
            placeholder="Add important points here..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-24 border-2 border-gray-400 placeholder:text-gray-400 hover:border-gray-500 transition-colors"
          />
          <Button
            type="button"
            onClick={handleAddComment}
            className="w-full bg-blue-800 hover:bg-blue-900 text-white transition-all shadow-md hover:shadow-lg"
          >
            Add Comment
          </Button>
        </div>

        {/* Comments List */}
        {comments.length > 0 && (
          <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
            {comments.map((comment, index) => (
              <div
                key={index}
                className="border-l-4 border-blue-800 bg-blue-50 p-3 rounded shadow-sm"
              >
                <p className="text-foreground mb-2 whitespace-pre-wrap break-words">{comment.text}</p>
                <p className="text-muted-foreground italic">{comment.timestamp}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Download CSV Template */}
      <div className="bg-white rounded-lg shadow-lg border-2 border-gray-200 p-3 lg:p-4">
        <h3 className="mb-3">CSV Template</h3>
        <p className="text-muted-foreground mb-4">
          Download the vertical template for easy data entry in Excel.
        </p>
        <Button
          type="button"
          onClick={handleDownloadTemplate}
          className="w-full bg-green-800 hover:bg-green-900 text-white transition-all shadow-md hover:shadow-lg"
        >
          <Download className="w-4 h-4 mr-2" />
          Download Template
        </Button>
      </div>
    </div>
  );
}
