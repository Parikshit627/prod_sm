import { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

export function PolicyChecksSidebar() {
  const [nilDepreciation, setNilDepreciation] = useState('');
  const [endorsement, setEndorsement] = useState('As per Policy');
  const [breakIn, setBreakIn] = useState('no');
  const [ncb, setNcb] = useState('No');
  const [previousPolicy, setPreviousPolicy] = useState('no');
  const [iiiPartPolicy, setIiiPartPolicy] = useState('no');

  // Handle input trimming on paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text/plain').trim();
    const target = e.target as HTMLInputElement;
    target.value = pastedText;
  };

  return (
    <div className="w-full lg:w-72 xl:w-80 flex-shrink-0 space-y-4 lg:space-y-6">
      {/* Policy Checks */}
      <div className="bg-white rounded-lg shadow-lg border-2 border-gray-200 p-3 lg:p-4">
        <h2 className="mb-4 text-foreground">Policy Checks</h2>

        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="claimSerialNo">Claim Serial No.</Label>
            <Input
              id="claimSerialNo"
              defaultValue="01"
              className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors font-bold"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insuredDeclaredValue">Insured Declared Value (IDV)</Label>
            <Input
              id="insuredDeclaredValue"
              type="number"
              step="0.01"
              placeholder="e.g., 72000.00"
              className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors font-bold"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nilDepreciation">
              Nil Depreciation Policy? <span className="text-red-600">*</span>
            </Label>
            <Select value={nilDepreciation} onValueChange={setNilDepreciation} required>
              <SelectTrigger className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="endorsement">Endorsement?</Label>
            <Input
              id="endorsement"
              value={endorsement}
              onChange={(e) => setEndorsement(e.target.value)}
              className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hpaWith">HPA With?</Label>
            <Input
              id="hpaWith"
              placeholder="e.g., ABCD Finance Co."
              className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="breakIn">Break In?</Label>
            <Select value={breakIn} onValueChange={setBreakIn}>
              <SelectTrigger className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ncbp">NCB?</Label>
            <Input
              id="ncbp"
              value={ncb}
              onChange={(e) => setNcb(e.target.value)}
              placeholder="e.g., No, 20%, 25%, 35%"
              className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors"
              onPaste={handlePaste}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="previousPolicy">Previous Policy?</Label>
            <Select value={previousPolicy} onValueChange={setPreviousPolicy}>
              <SelectTrigger className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="iiiPartPolicy">IIIrd Part Policy?</Label>
            <Select value={iiiPartPolicy} onValueChange={setIiiPartPolicy}>
              <SelectTrigger className="border-2 border-cyan-600 bg-cyan-100 text-cyan-900 hover:border-cyan-700 transition-colors">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
