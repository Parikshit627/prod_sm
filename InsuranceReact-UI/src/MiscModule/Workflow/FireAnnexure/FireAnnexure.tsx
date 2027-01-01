import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { fireSurveyService } from '../../services/fire-survey-service';
import { miscReportService } from '../../services/misc-report-service';
import { incrementStatusRefreshTrigger } from '../../../store/slices/miscIntimationSlice';
import type { FireAnnexureModel } from '../../types/fireTypes';

interface FireAnnexureProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}

const DEFAULT_DOCUMENTS = [
  'Policy copy with schedule and endorsements',
  'Claim form',
  'FIR / police complaint (if applicable)',
  'Fire brigade report / attendance certificate',
  'Panchnama / spot survey report',
  'Photographs and video evidence',
  'Purchase invoices / fixed asset register',
  'Stock statements / stock register / GST returns',
  'Repair estimates / OEM report',
  'Salvage segregation statement',
  'Previous loss history',
  'Any other relevant document',
];

interface PhotoItem {
  uuid: string;
  docName: string;
  base64Data: string;
}

export function FireAnnexure({ intimationGenId, referenceNo, readOnly }: FireAnnexureProps) {
  const dispatch = useDispatch();
  const [documents, setDocuments] = useState(() => DEFAULT_DOCUMENTS.map((name) => ({
    name,
    status: 'Not received',
    remarks: '',
  })));
  const [otherDocuments, setOtherDocuments] = useState('');
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!referenceNo) return;
    setLoadingPhotos(true);
    miscReportService
      .fetchFilesFromFileSystem({ referenceNo, type: 'images', size: 100 })
      .then((response) => {
        const items = (response?.data || [])
          .filter((file) => !!file.base64Data)
          .map((file, index) => ({
            uuid: `photo-${index}`,
            docName: file.docName || `Photograph ${index + 1}`,
            base64Data: file.base64Data,
          }));
        setPhotos(items);
      })
      .catch(() => toast.error('Unable to load the photo gallery.'))
      .finally(() => setLoadingPhotos(false));
  }, [referenceNo]);

  useEffect(() => {
    if (!intimationGenId) return;
    fireSurveyService
      .getAnnexure(intimationGenId)
      .then((response) => {
        if (response.httpStatus !== 'OK' || !response.data) return;
        const data = response.data as FireAnnexureModel;
        if (Array.isArray(data.documents) && data.documents.length) {
          setDocuments(data.documents);
        }
        setOtherDocuments(data.otherDocuments || '');
        if (data.captions) {
          const map: Record<string, string> = {};
          data.captions.forEach((item, index) => {
            map[item.uuid || `photo-${index}`] = item.caption;
          });
          setCaptions(map);
        }
      })
      .catch(() => undefined);
  }, [intimationGenId]);

  const updateDocument = (index: number, patch: Partial<{ status: string; remarks: string }>) => {
    setDocuments((current) => current.map((doc, i) => (i === index ? { ...doc, ...patch } : doc)));
  };

  const save = async () => {
    if (!intimationGenId) {
      toast.error('Missing intimation id. Cannot save the annexure.');
      return;
    }
    setSaving(true);
    try {
      const payload: FireAnnexureModel = {
        documents,
        otherDocuments,
        captions: photos.map((photo) => ({
          uuid: photo.uuid,
          caption: captions[photo.uuid] || photo.docName,
          category: 'Site photograph',
        })),
      };
      const response = await fireSurveyService.saveAnnexure(
        intimationGenId,
        payload as any,
        localStorage.getItem('userName') || undefined,
      );
      if (response.httpStatus === 'OK') {
        toast.success('Fire annexure checklist saved.');
        dispatch(incrementStatusRefreshTrigger());
      } else {
        toast.error(response.message || 'Unable to save the annexure.');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Unable to save the annexure.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <section className="mb-5">
        <h3 className="mb-2 text-sm font-bold text-slate-800">Photograph gallery</h3>
        {loadingPhotos && <div className="text-xs text-slate-500">Loading photographs…</div>}
        {!loadingPhotos && photos.length === 0 && (
          <div className="rounded border border-dashed border-slate-300 p-4 text-xs text-slate-500">
            No photographs were found for this reference. Upload them from the Photo Wizard; the final report
            reads them server-side.
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <div key={photo.uuid} className="rounded border border-slate-200 bg-white p-2">
              <img
                src={photo.base64Data.startsWith('data:') ? photo.base64Data : `data:image/jpeg;base64,${photo.base64Data}`}
                alt={photo.docName}
                className="h-40 w-full object-contain"
              />
              <input
                value={captions[photo.uuid] ?? photo.docName}
                disabled={readOnly}
                onChange={(event) => setCaptions((current) => ({ ...current, [photo.uuid]: event.target.value }))}
                className="mt-2 w-full rounded border border-slate-300 p-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mb-5">
        <h3 className="mb-2 text-sm font-bold text-slate-800">Document checklist</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-300 p-2">Document</th>
                <th className="border border-slate-300 p-2">Status</th>
                <th className="border border-slate-300 p-2">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc, index) => (
                <tr key={doc.name}>
                  <td className="border border-slate-300 p-2">{doc.name}</td>
                  <td className="border border-slate-300 p-2">
                    <select value={doc.status} disabled={readOnly}
                      onChange={(event) => updateDocument(index, { status: event.target.value })}
                      className="w-full rounded border border-slate-300 p-1 text-xs">
                      {['Received', 'Not received', 'Not applicable'].map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-slate-300 p-2">
                    <input value={doc.remarks} disabled={readOnly}
                      onChange={(event) => updateDocument(index, { remarks: event.target.value })}
                      className="w-full rounded border border-slate-300 p-1 text-xs" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <label className="mt-3 block text-xs font-semibold text-slate-600">
          Additional documents / notes
          <textarea rows={2} value={otherDocuments} disabled={readOnly}
            onChange={(event) => setOtherDocuments(event.target.value)}
            className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
        </label>
      </section>

      <div className="flex justify-end">
        <button type="button" onClick={save} disabled={saving || readOnly}
          className="rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 py-2 text-sm font-semibold text-black hover:bg-[#bbdefb] disabled:opacity-60">
          {saving ? 'Saving…' : 'Save annexure checklist'}
        </button>
      </div>
    </div>
  );
}

export default FireAnnexure;


