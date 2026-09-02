/**
 * About Loss Page Component
 * 
 * Third page of the survey report containing:
 * - Initial information of loss occurrence
 * - Affected asset description with image upload
 * - LOR (List of Requirements) raised
 * 
 * TODO: When integrating with backend:
 * - Save image to cloud storage
 * - Implement auto-save for contentEditable fields
 * - Save LOR table data structure
 */

import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Plus, Minus } from 'lucide-react';
import { SurveyFieldData, initialSurveyData } from '../../MISC_DUMMY_DATA/SurveyFieldData';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';
import { shortcutSwapper } from '../helperFunction/shortcutSwapper';
import axios from 'axios';
import { API_BASE_URL } from '../../api-constants/baseUrls';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { AboutLossFormData } from './AboutLossPageNew';
import { miscSurveyWizardService } from '../services/misc-survey-wizard-service';

interface MarineAboutLossProps {
    fieldData: SurveyFieldData;
    currentFocusedElement: HTMLElement | null;
    onFocus: (element: HTMLElement) => void;
    onFieldChange: (fieldId: string, value: string) => void;
    onFormatUpdate: () => void;
    referenceNo: string;

    cattleintimationgenid: number;
    tagNo: string;
    readOnly?: boolean;
}
interface LorRequirement {
    left: string;
    right: string;
}
export interface MarineAboutLossFormData {
    initialInformation: string;
    assetDescription: string;
    lorRequirements: LorRequirement[];


}
export interface MarineAboutLossRef {
    generatePdfBase64: () => Promise<string>;
    getFormData: () => MarineAboutLossFormData;
    replaceShortcuts: (shortcutValues: Record<string, string>) => void;
    setFormData: (data: MarineAboutLossFormData) => void;
    clearFormData: () => void;
    getUploadedImage: () => string | null;
    getUploadedImage2: () => string | null;
}

const MarineAboutLoss = forwardRef<MarineAboutLossRef, MarineAboutLossProps>(({
    fieldData,
    onFocus,
    onFieldChange,
    onFormatUpdate,
    referenceNo,
    cattleintimationgenid,
    tagNo,
    readOnly = false,
}, ref) => {

    const initialInfoRef = useRef<HTMLDivElement>(null);
    const assetDescriptionRef = useRef<HTMLDivElement>(null);
    // Bounds the live-editable stack (heading 4 box + heading 4.1 box) to the
    // fixed 283mm print-safe column (9mm-from-top to 5mm-from-bottom). Both
    // editable boxes grow with content, but neither may push the combined
    // stack past this container — see guardOverflow() below.
    const contentZoneRef = useRef<HTMLDivElement>(null);

    const initialInfoLastValid = useRef<string>('');
const assetDescLastValid = useRef<string>('');

    const [lorRequirements, setLorRequirements] = useState<LorRequirement[]>([
        { left: "Policy with the list of the Insured Items.", right: "Health-Certificate at policy commencement." },
        { left: "Pre-Inspection if any?", right: "Claim-form mentioning brief details of loss." },
        { left: "Post Mortem Report by the qualified doctor.", right: "Valuation Report by the qualified doctor." },
        { left: "Witness (5) for Panchama", right: "Any other documents relevant" }
    ]);

    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [imageUuid, setImageUuid] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previousUuid, setPreviousUuid] = useState<string | null>(null);

    const [uploadedImage2, setUploadedImage2] = useState<string | null>(null);
    const [imageUuid2, setImageUuid2] = useState<string | null>(null);
    const [isUploading2, setIsUploading2] = useState(false);
    const [isDragging2, setIsDragging2] = useState(false);
    const fileInputRef2 = useRef<HTMLInputElement>(null);
    const [previousUuid2, setPreviousUuid2] = useState<string | null>(null);

    const [initialInfo, setInitialInfo] = useState('');
    const [assetDescription, setAssetDescription] = useState('');
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    const assetDetail = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.assetDetail
    );
    const insuredName = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.insuredName
    );
    const surveyorMobile = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.surveyorMobile
    );
    const estimatedAmount = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.estimatedAmount
    );
    const insuredMobile = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.insuredMobile
    );
    const dateLoss = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.dateLoss
    );
    const lossTime = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.lossTime
    );
    const dateSurvey = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails?.dateSurvey
    );
    



    const [origin, setOrigin] = useState('');
    const [destination, setDestination] = useState('');
    const [claimantRepresentative, setClaimantRepresentative] = useState('');
    const [claimantContact, setClaimantContact] = useState('');
    const [firAny, setFirAny] = useState('');
    const [placeOfLoss, setPlaceOfLoss] = useState('');
    

    console.log(assetDetail);
    const companyGenId = useSelector(
        (state: RootState) =>
            state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId
    );

    const replaceShortcutsInHTML = (html: string, shortcutValues: Record<string, string>): string => {
        console.log('[AboutLossPageNew] replaceShortcutsInHTML - Input HTML:', html);
        console.log('[AboutLossPageNew] Shortcut values available:', Object.keys(shortcutValues).length);
        let result = html;
        const shortcutPattern = /\{([^}]+)\}/g;
        let match;
        shortcutPattern.lastIndex = 0;
        while ((match = shortcutPattern.exec(html)) !== null) {
            const fullMatch = match[0];
            const shortcutName = match[1];

            console.log(`[AboutLossPageNew] Found shortcut: ${fullMatch}, extracting key: ${shortcutName}`);
            if (shortcutValues.hasOwnProperty(shortcutName)) {
                const value = shortcutValues[shortcutName];
                console.log(`[AboutLossPageNew] ✅ Replacing ${fullMatch} with: "${value}"`);
                result = result.split(fullMatch).join(value);
            } else {
                console.log(`[AboutLossPageNew] ❌ Shortcut ${fullMatch} not found in values - leaving as is`);
                console.log(`[AboutLossPageNew] Available shortcuts:`, Object.keys(shortcutValues).slice(0, 10).join(', '), '...');
            }
        }

        console.log('[AboutLossPageNew] replaceShortcutsInHTML - Output HTML:', result);
        return result;
    };
    useImperativeHandle(ref, () => ({
        generatePdfBase64: async () => {
            console.log('[MarineAboutLoss] === PDF GENERATION START (Safe Clone) ===');

            const container = document.querySelector('[data-tab="about-loss"]');
            if (!container) {
                throw new Error("About Loss container not found");
            }

            // Create A4 wrapper with 17mm margins for the content
            const wrapper = document.createElement("div");
            wrapper.style.position = "fixed";
            wrapper.style.top = "-10000px";
            wrapper.style.left = "-10000px";
            wrapper.style.width = "210mm";
            wrapper.style.height = "297mm";
            wrapper.style.backgroundColor = "#ffffff";
            wrapper.style.display = "flex";
            wrapper.style.justifyContent = "center";
            wrapper.style.alignItems = "flex-start";
            wrapper.style.boxSizing = "border-box";
            wrapper.style.overflow = "hidden";

            // Clone container off-screen
            const clone = container.cloneNode(true) as HTMLElement;
            clone.style.position = "static";
            clone.style.width = "176mm";
            clone.style.height = "100%";
            clone.style.backgroundColor = "transparent";

            wrapper.appendChild(clone);
            document.body.appendChild(wrapper);

            try {
                const result = await generatePdfFromElement({
                    element: wrapper,
                    scale: 2,
                    quality: 0.95,
                    margins: { top: 0, right: 0, bottom: 0, left: 0 },
                    orientation: 'p',
                    format: 'a4',
                    enableLogging: true,
                    logPrefix: '[AboutLossPageNew]',
                    fitToWidth: true
                });
                console.log('[AboutLossPageNew] Result:', {
                    fileSizeKB: result.fileSizeKB,
                    fileSizeMB: result.fileSizeMB,
                    pageCount: result.pageCount
                });

                return result.base64;
            } finally {
                document.body.removeChild(wrapper);
            }
        },
        getFormData: () => {
            const initialInformationHTML = initialInfoRef.current?.innerHTML || '';
            const assetDescriptionHTML = assetDescriptionRef.current?.innerHTML || '';
            const formData: AboutLossFormData = {
                initialInformation: initialInformationHTML,
                assetDescription: assetDescriptionHTML,
                lorRequirements: lorRequirements
            };
            return formData;
        },
        replaceShortcuts: (shortcutValues: Record<string, string>) => {
            console.log('[AboutLossPageNew] replaceShortcuts() called with:', shortcutValues);

            const initialInfoDiv = initialInfoRef.current;
            if (initialInfoDiv) {
                const originalText = initialInfoDiv.innerHTML;
                const newText = replaceShortcutsInHTML(originalText, shortcutValues);
                if (originalText !== newText) {
                    initialInfoDiv.innerHTML = newText;
                    onFieldChange('initial-info', newText);
                }
            }
            const assetDescriptionDiv = assetDescriptionRef.current;
            if (assetDescriptionDiv) {
                const originalText = assetDescriptionDiv.innerHTML;
                const newText = replaceShortcutsInHTML(originalText, shortcutValues);
                if (originalText !== newText) {
                    assetDescriptionDiv.innerHTML = newText;
                    onFieldChange('asset-description', newText);
                }
            }
            const updatedLorRequirements = lorRequirements.map((req, index) => {
                const originalLeft = req.left;
                const originalRight = req.right;

                const newLeft = replaceShortcutsInHTML(originalLeft, shortcutValues);
                const newRight = replaceShortcutsInHTML(originalRight, shortcutValues);
                if (originalLeft !== newLeft || originalRight !== newRight) {
                    console.log(`[AboutLossPageNew] LOR Row ${index + 1} updated`);
                }
                return {
                    left: newLeft,
                    right: newRight
                };
            });
            setLorRequirements(updatedLorRequirements);
        },
        setFormData: (data: AboutLossFormData) => {
            setIsDataLoaded(true);
            console.log('[AboutLossPageNew] setFormData() called with:', data);
            const initialInfoDiv = initialInfoRef.current;
            if (initialInfoDiv) {
                initialInfoDiv.innerHTML = data.initialInformation;
                onFieldChange('initial-info', data.initialInformation);
                initialInfoLastValid.current = data.initialInformation;
            }
            const assetDescriptionDiv = assetDescriptionRef.current;
            if (assetDescriptionDiv) {
                assetDescriptionDiv.innerHTML = data.assetDescription;
                onFieldChange('asset-description', data.assetDescription);
                assetDescLastValid.current = data.assetDescription;
            }
            setLorRequirements(data.lorRequirements);
        },
        clearFormData: () => {
            const templateInitialInfo = initialSurveyData['initial-info'];
            console.log('[AboutLossPageNew] Original template (before swap):', templateInitialInfo);
            const processedInitialInfo = shortcutSwapper(templateInitialInfo);
            console.log('[AboutLossPageNew] Processed template (after swap):', processedInitialInfo);
            const initialInfoDiv = initialInfoRef.current;
            if (initialInfoDiv) {
                initialInfoDiv.innerHTML = processedInitialInfo;
                onFieldChange('initial-info', processedInitialInfo);
                initialInfoLastValid.current = processedInitialInfo;
            }
            const assetDescriptionDiv = assetDescriptionRef.current;
            if (assetDescriptionDiv) {
                assetDescriptionDiv.innerHTML = initialSurveyData['asset-description'];
                onFieldChange('asset-description', initialSurveyData['asset-description']);
                assetDescLastValid.current = initialSurveyData['asset-description'];
            }
            const defaultLorTemplate = [
                { left: "Policy with the list of the Insured Items.", right: "Health-Certificate at policy commencement." },
                { left: "Pre-Inspection if any?", right: "Claim-form mentioning brief details of loss." },
                { left: "Post Mortem Report by the qualified doctor.", right: "Valuation Report by the qualified doctor." },
                { left: "Witness (5) for Panchama", right: "Any other documents relevant" }
            ];
            setLorRequirements(defaultLorTemplate);
        },
        getUploadedImage: () => uploadedImage,
        getUploadedImage2: () => uploadedImage2,
    }), [lorRequirements, replaceShortcutsInHTML, onFieldChange, claimantRepresentative, claimantContact, firAny, placeOfLoss, uploadedImage, uploadedImage2]);


    const nonMotorType = useSelector(
        (state: any) => state.miscIntimation.nonMotorType
    );

    const splitHtmlContent = (html: string) => {
        const regex = /(<strong>\s*Survey observations:\s*<\/strong>)/i;
        const parts = html.split(regex);

        return {
            initialInfo: parts[0] || '',
            assetDescription: parts[1] && parts[2]
                ? parts[1] + parts[2]
                : ''
        };
    };

    const replacePlaceholders = (html: string) => {
        return html
            .replace(/OWNER_NAME/g, claimantRepresentative || '________')
            .replace(/SURVEYOR_NUMBER/g, surveyorMobile || '________')
            .replace(/ENTER_AMOUNT/g, estimatedAmount?.toString() || '________')
            .replace(/OWNER_MOBILE/g, claimantContact || '________')
            .replace(/LOSS_DATE/g, formatDate(dateLoss))
.replace(/SURVEY_DATE/g, formatDate(dateSurvey))
            .replace(/LOSS_TIME/g, formatTime(lossTime))
            .replace(/FIR_DETAILS/g, firAny?.trim()
                ? `&nbsp;&nbsp;FIR No. <strong>${firAny}</strong> was lodged by the claimant regarding the said incident.`
                : '     FIR was not lodged by the claimant regarding the said incident.')
            .replace(/ORIGIN/g, origin || '________')
            .replace(/DESTINATION/g, destination || '________')
            .replace(/PLACE_OF_LOSS/g, placeOfLoss || '________')
            .replace(/LOSSPLACE/g, placeOfLoss || '________');
    };

    const fetchIncidentDetails = async () => {
    try {
        const type = nonMotorType?.toLowerCase();

        let data: any = null;

        if (type === "marine") {
            const response =
                await miscSurveyWizardService.getMarineIncidentDetails(
                    cattleintimationgenid
                );

            if (
                (response.httpStatus === "OK" || response.status === 200) &&
                response.data
            ) {
                data = response.data;
            }
        } else if (type === "liability") {
            const response = await axios.get(
                `${API_BASE_URL}/engineering/getFieldSurveyDetails`,
                {
                    params: {
                        cattleIntimationGenId: cattleintimationgenid,
                    },
                }
            );

            console.log(
                "[AboutLoss] Engineering Field Survey API Response:",
                response.data
            );

            if (
                response.status === 200 &&
                response.data?.data
            ) {
                data = response.data.data;
            }
        }

        if (!data) return;

        // Marine fields
        if (type === "marine") {
            setOrigin(data.origin || "");
            setDestination(data.destination || "");
            setClaimantRepresentative(
                data.claimantRepresentative || ""
            );
            setClaimantContact(
                data.claimantContact || ""
            );
            setFirAny(
                data.firAny || ""
            );
            setPlaceOfLoss(
                data.placeOfLoss || ""
            );
        }

        // Liability / Engineering fields
        if (type === "liability") {
            setClaimantRepresentative(
                data.nameOfPersonOperating || ""
            );

            setClaimantContact(
                data.contactDetailsOperator || ""
            );

            setPlaceOfLoss(
                data.exactPlaceOfLoss || ""
            );

            setFirAny(
                data.reportNumberIssued || ""
            );

            // Optional values for placeholders
            setOrigin("");
            setDestination("");

            console.log("[AboutLoss] Liability mapped data:", {
                claimantRepresentative: data.nameOfPersonOperating,
                claimantContact: data.contactDetailsOperator,
                placeOfLoss: data.exactPlaceOfLoss,
                reportNumber: data.reportNumberIssued,
                dateOfLoss: data.dateOfLoss,
                estimatedLoss: data.estimatedLossAmountRs,
            });
        }

    } catch (error) {
        console.error(
            "[AboutLoss] Failed to fetch incident/field survey details:",
            error
        );
    }
};

    const fetchAboutLossByType = async () => {
        try {
            const response = await axios.get(
                `${API_BASE_URL}/cattle/getAboutLossByType`,
                {
                    params: { nonMotorType }
                }
            );
            const data = response.data?.data;
            if (data?.htmlBody) {
                const processedHtml = replacePlaceholders(data.htmlBody);
                const { initialInfo, assetDescription } = splitHtmlContent(processedHtml);
                setInitialInfo(initialInfo);
                setAssetDescription(assetDescription);

                onFieldChange('initial-info', initialInfo);
                onFieldChange('asset-description', assetDescription);
            }
        } catch (error) {
            console.error("Failed to fetch About Loss data:", error);
        }
    };

    useEffect(() => {
        if (cattleintimationgenid) {
            fetchIncidentDetails();
        }
    }, [cattleintimationgenid]);
    useEffect(() => {
        console.log("🔥 nonMotorType:", nonMotorType);
    }, [nonMotorType]);

    useEffect(() => {
        if (!nonMotorType || isDataLoaded) return;

        fetchAboutLossByType();

    }, [nonMotorType, isDataLoaded, origin, destination, claimantRepresentative, claimantContact, firAny, placeOfLoss]);
    const addLorRow = () => {
        setLorRequirements([...lorRequirements, { left: "", right: "" }]);
        console.log('[AboutLossPageNew] New total rows:', lorRequirements.length + 1);
    };
    const removeLorRow = () => {
        if (lorRequirements.length > 1) {
            setLorRequirements(lorRequirements.slice(0, -1));
        } else {
            console.log('[AboutLossPageNew] Cannot remove - minimum 1 row required');
        }
    };
    const updateLorCell = (index: number, field: 'left' | 'right', value: string) => {
        console.log(`[AboutLossPageNew] LOR cell updated - Row ${index + 1}, Field: ${field}, Value:`, value);
        const updated = [...lorRequirements];
        updated[index][field] = value;
        setLorRequirements(updated);
    };
    const handleImageClick = () => {
        fileInputRef.current?.click();
    };
    const uploadImageToServer = async (file: File) => {
        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append("file", file);
            formData.append("referenceNo", referenceNo);
            formData.append("uploadType", "images");
            const response = await axios.post(
                `${API_BASE_URL}/restore/uploadFile`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );
            if (response.data?.uuid) {
                const uuid = response.data.uuid;
                const fileType = file.type.split("/")[1];

                const name = uuid.substring(0, uuid.lastIndexOf("."));
                const ext = uuid.substring(uuid.lastIndexOf("."));
                const lossUuid = `${name}_loss${ext}`;
                if (previousUuid) {
                    await deletePreviousImage(previousUuid);
                }
                setPreviousUuid(uuid);
                setImageUuid(lossUuid);
                await submitFinalDocument(uuid, fileType);
            }
        } catch (error) {
            console.error("Image upload failed:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const fetchLossImageFromFinalDocument = async () => {
        try {
            console.log('Step 1: Calling finalDocumentView API');

            const response = await axios.get(
                `${API_BASE_URL}/surveyWizad/finalDocumentView`,
                {
                    params: {
                        companyGenId: companyGenId,
                        insurenceGenId: cattleintimationgenid,
                        vehicleNumber: assetDetail,
                        requestFor: "images"
                    }
                }
            );

            const images = response.data?.data;

            if (!images || images.length === 0) {
                console.log('❌ No images found');
                return;
            }

            console.log('Step 2: Total images:', images.length);

            const lossImages = images.filter((img: any) =>
                img.docName?.includes('_loss') && !img.docName?.includes('_loss2')
            );

            if (lossImages.length === 0) {
                console.log('❌ No loss images found');
                return;
            }
            const latestImage = lossImages.sort(
                (a: any, b: any) =>
                    new Date(b.docUploadTime).getTime() -
                    new Date(a.docUploadTime).getTime()
            )[0];

            console.log('Step 3: Latest loss image:', latestImage);

            const uuid = latestImage.docUuid;

            console.log('Step 4: Fetching file with UUID:', uuid);

            const fileResponse = await axios.get(
                `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
                {
                    params: {
                        uuid: uuid,
                        referenceNo: referenceNo,
                        uploadType: "images"
                    }
                }
            );

            const base64Data = fileResponse.data?.data?.base64Data;

            if (base64Data) {
                setUploadedImage(`data:image/png;base64,${base64Data}`);
                setImageUuid(uuid);
                setPreviousUuid(uuid);
                console.log('✅ Image loaded successfully');
            } else {
                console.log('❌ No base64 data received');
            }

        } catch (error) {
            console.error('❌ Error:', error);
        }
    };
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        await uploadImageToServer(file);
    };
    const submitFinalDocument = async (uuid: string, fileType: string) => {
        try {
            const name = uuid.substring(0, uuid.lastIndexOf("."));
            const ext = uuid.substring(uuid.lastIndexOf("."));
            const payload = {
                vehicleNumber: assetDetail,
                insurenceGenId: Number(cattleintimationgenid),
                referenceNo: referenceNo,
                companyGenId: companyGenId,
                applicationType: "cattle",
                images: [
                    {
                        imgUuid: uuid,
                        imgName: `${name}_loss${ext}`,
                        imgType: fileType,
                        imgUploadTime: new Date().toISOString(),
                        imgTime: new Date().toISOString(),

                    }
                ],
                video: [],
                documents: [],
                action: "submit"
            };
            await axios.post(
                `${API_BASE_URL}/surveyWizad/finalDocumentSubmission`,
                payload
            );
            await fetchLossImageFromFinalDocument();
        } catch (error) {
            console.error("Document submission failed:", error);
        }
    };
    const deletePreviousImage = async (uuid: string) => {
        try {
            await axios.post(
                `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
                null,
                {
                    params: {
                        uuid: uuid,  // ORIGINAL uuid.png
                        referenceNo,
                        uploadType: "images"
                    }
                }
            );
        } catch (error) {
            console.error("Delete failed:", error);
        }
    };
    const formatDate = (date: string | null | undefined) => {
    if (!date) return '________';

    const d = new Date(date);

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear()).slice(-2);

    return `${day}/${month}/${year}`;
};
const formatTime = (time: string | null | undefined) => {
    if (!time) return '________';

    // Handles both "18:42" and "18:42:00"
    const [hour, minute] = time.split(':');

    const date = new Date();
    date.setHours(Number(hour), Number(minute));

    return date.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
};
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };
    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const uploadImageToServer2 = async (file: File) => {
        try {
            setIsUploading2(true);
            const formData = new FormData();
            formData.append("file", file);
            formData.append("referenceNo", referenceNo);
            formData.append("uploadType", "images");

            const response = await axios.post(
                `${API_BASE_URL}/restore/uploadFile`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            if (response.data?.uuid) {
                const uuid = response.data.uuid;
                const fileType = file.type.split("/")[1];
                const name = uuid.substring(0, uuid.lastIndexOf("."));
                const ext = uuid.substring(uuid.lastIndexOf("."));
                const lossUuid2 = `${name}_loss2${ext}`;  // ← _loss2 suffix

                if (previousUuid2) {
                    await deletePreviousImage(previousUuid2);
                }
                setPreviousUuid2(uuid);
                setImageUuid2(lossUuid2);
                await submitFinalDocument2(uuid, fileType);
            }
        } catch (error) {
            console.error("Image 2 upload failed:", error);
        } finally {
            setIsUploading2(false);
        }
    };

    const submitFinalDocument2 = async (uuid: string, fileType: string) => {
        try {
            const name = uuid.substring(0, uuid.lastIndexOf("."));
            const ext = uuid.substring(uuid.lastIndexOf("."));
            const payload = {
                vehicleNumber: assetDetail,
                insurenceGenId: Number(cattleintimationgenid),
                referenceNo: referenceNo,
                companyGenId: companyGenId,
                applicationType: "cattle",
                images: [
                    {
                        imgUuid: uuid,
                        imgName: `${name}_loss2${ext}`,   // ← _loss2 suffix
                        imgType: fileType,
                        imgUploadTime: new Date().toISOString(),
                        imgTime: new Date().toISOString(),
                    }
                ],
                video: [],
                documents: [],
                action: "submit"
            };
            await axios.post(`${API_BASE_URL}/surveyWizad/finalDocumentSubmission`, payload);
            await fetchLossImage2FromFinalDocument();
        } catch (error) {
            console.error("Document 2 submission failed:", error);
        }
    };

    const fetchLossImage2FromFinalDocument = async () => {
        try {
            const response = await axios.get(
                `${API_BASE_URL}/surveyWizad/finalDocumentView`,
                {
                    params: {
                        companyGenId: companyGenId,
                        insurenceGenId: cattleintimationgenid,
                        vehicleNumber: assetDetail,
                        requestFor: "images"
                    }
                }
            );

            const images = response.data?.data;
            if (!images || images.length === 0) return;

            // Filter specifically for _loss2 images
            const loss2Images = images.filter((img: any) =>
                img.docName?.includes('_loss2')
            );
            if (loss2Images.length === 0) return;

            const latestImage = loss2Images.sort(
                (a: any, b: any) =>
                    new Date(b.docUploadTime).getTime() - new Date(a.docUploadTime).getTime()
            )[0];

            const fileResponse = await axios.get(
                `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
                {
                    params: {
                        uuid: latestImage.docUuid,
                        referenceNo: referenceNo,
                        uploadType: "images"
                    }
                }
            );

            const base64Data = fileResponse.data?.data?.base64Data;
            if (base64Data) {
                setUploadedImage2(`data:image/png;base64,${base64Data}`);
                setImageUuid2(latestImage.docUuid);
                setPreviousUuid2(latestImage.docUuid);
            }
        } catch (error) {
            console.error('Error fetching loss image 2:', error);
        }
    };
    useEffect(() => {
        if (!assetDetail || !cattleintimationgenid || !referenceNo) return;

        fetchLossImageFromFinalDocument();
        fetchLossImage2FromFinalDocument();
    }, [assetDetail, cattleintimationgenid, referenceNo]);

    useEffect(() => {
    if (initialInfoRef.current) {
        initialInfoLastValid.current = initialInfoRef.current.innerHTML;
    }
    if (assetDescriptionRef.current) {
        assetDescLastValid.current = assetDescriptionRef.current.innerHTML;
    }
}, [initialInfo, assetDescription, fieldData]);
    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith("image/")) {
            await uploadImageToServer(file);
        }
    };
    const placeCaretAtEnd = (el: HTMLElement) => {
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
};

// Both editable boxes (4. INITIAL INFORMATION and 4.1 AFFECTED ASSET-DESCRIPTION)
// are height:auto — they expand freely as the surveyor types, and the heading
// above the box being edited never moves. What must never happen is the
// *combined* stack crossing the bottom print-safe (magenta) line. So instead
// of capping each box at its own fixed height, we measure the shared
// contentZoneRef wrapper: if the stack's natural height (scrollHeight) now
// exceeds the fixed 283mm safe column (clientHeight), the edit that caused it
// is reverted and the caret is restored — exactly where the old per-box guard
// used to clip, just measured against the whole page instead of one field.
const guardOverflow = (
    el: HTMLDivElement,
    lastValidRef: React.MutableRefObject<string>
): boolean => {
    const zone = contentZoneRef.current;
    if (zone && zone.scrollHeight > zone.clientHeight) {
        el.innerHTML = lastValidRef.current;
        placeCaretAtEnd(el);
        return true;
    }
    lastValidRef.current = el.innerHTML;
    return false;
};
    return (
        // Outer viewport wrapper — purely a scroll/centering shell for the editor
        // screen. It carries no data-tab attribute; the true capture target for
        // print/PDF is the A4 canvas below, so the exported PDF is a pixel-for-
        // pixel match of exactly what's on screen inside the red page-edge line.
        <div className="w-full h-full flex items-start justify-center overflow-auto bg-white print:block print:overflow-visible print:p-0 print:m-0">

            {/* Browser print reset — without this, the browser's own default
                page margin (usually ~12.7mm on all sides) adds white space
                around the page even though our canvas is already exactly
                A4-sized. This forces the physical paper's printable area to
                start at 0,0 with no browser-added margin, so the red box's
                210mm × 297mm content fills the sheet edge-to-edge. The red
                and magenta guide boxes themselves are hidden via print:hidden
                further below — only the content inside them ever prints. */}
            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                }
            `}</style>

            {/* ================================================================
                A4 PAGE CANVAS — 210mm × 297mm, fixed physical size.
                Rendering the canvas at true mm dimensions (rather than a
                variable w-full/h-full box later "fit to A4" at export time)
                is what makes the on-screen editor an exact mirror of the
                printed/PDF page — no separate scale factor, no surprises.
            ================================================================ */}
            <div
                data-tab="about-loss"
                className="relative bg-white print:m-0"
                style={{
                    width: '210mm',
                    height: '297mm',
                    margin: 0,
                    flexShrink: 0,
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                }}
            >
                {/* ---- Page-edge guide (RED) — screen-only, never prints.
                     If your page-frame/wrapper already draws this border,
                     delete this block to avoid a duplicate line. ---- */}
                {/* <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none print:hidden"
                    style={{ border: '0.3mm solid #ff0000' }}
                /> */}

                {/* ---- Print-safe zone guide (MAGENTA) — 5mm inset on all
                     sides, screen-only indicator. Content crossing this line
                     is not print-safe. Delete if already provided upstream. ---- */}
                {/* <div
                    aria-hidden="true"
                    className="absolute pointer-events-none print:hidden"
                    style={{ top: '5mm', left: '5mm', right: '5mm', bottom: '5mm', border: '0.3mm dashed #ff00ff' }}
                /> */}

                {/* ================================================================
                    LIVE CONTENT ZONE
                    top:    9mm  → 5mm magenta inset + 4mm gap (heading 4 sits
                                    exactly 4mm below the top magenta line and
                                    never moves, regardless of content below it)
                    left:   17mm → content column starts 17mm from the left
                                    page edge
                    width:  176mm → leaves an equal 17mm margin on the right
                                    page edge (210mm − 17mm − 176mm = 17mm)
                    bottom: 5mm  → pinned to the bottom magenta line; nothing
                                    inside this zone may render past it
                    overflow: hidden acts as the hard safety net; guardOverflow()
                    below is what actually stops the surveyor from typing past
                    the limit in the first place.
                ================================================================ */}
                <div
                    ref={contentZoneRef}
                    className="absolute flex flex-col"
                    style={{ top: '9mm', left: '17mm', width: '176mm', bottom: '5mm', overflow: 'hidden' }}
                >
                    {/* Heading stays fixed here — the box below is what expands */}
                    <h2
                        className="text-[13pt]"
                        style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'bold', lineHeight: '1.2', margin: '0 0 2mm 0', flexShrink: 0 }}
                    >
                        4. INITIAL INFORMATION OF LOSS OCCURRENCE
                    </h2>
                    <div
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onFocus={(e) => onFocus(e.target as HTMLElement)}
                        onBlur={(e) => onFieldChange('initial-info', e.target.innerHTML || '')}
                        onInput={(e) => {
                            const blocked = guardOverflow(e.currentTarget, initialInfoLastValid);
                            if (!blocked) onFormatUpdate();
                        }}
                        className="w-full p-2 outline-none border border-[#ddd] bg-white focus:border-[#0066cc] focus:bg-[#f9fbff]"
                        style={{
                            flexShrink: 0,
                            minHeight: '60mm',
                            boxSizing: 'border-box',
                            overflowWrap: 'anywhere',
                            wordBreak: 'break-word',
                            lineHeight: '1.2',
                            fontFamily: 'Roboto Condensed, sans-serif',
                            fontSize: '12pt',
                            textAlign: 'justify',
                        }}
                        dangerouslySetInnerHTML={{
                            __html: initialInfo || fieldData['initial-info'] || ''
                        }}
                        ref={initialInfoRef}
                    />

                    {/* This heading "floats" down as the box above grows — it is
                        simply the next element in normal flow, not pinned. */}
                    <h2
                        className="text-[13pt]"
                        style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'bold', lineHeight: '1.2', margin: '3mm 0 2mm 0', flexShrink: 0 }}
                    >
                        4.1) AFFECTED ASSET-DESCRIPTION
                    </h2>
                    <div className="flex" style={{ gap: '3mm', flex: '1 1 auto', minHeight: 0 }}>

                        {/* LEFT — asset description, grows with content, same
                            overflow-guard behaviour as the box above */}
                        <div style={{ width: '50%', flexShrink: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                            <div
                                contentEditable={!readOnly}
                                suppressContentEditableWarning
                                onFocus={(e) => onFocus(e.target as HTMLElement)}
                                onBlur={(e) => onFieldChange('asset-description', e.target.innerHTML || '')}
                                onInput={(e) => {
                                    const blocked = guardOverflow(e.currentTarget, assetDescLastValid);
                                    if (!blocked) onFormatUpdate();
                                }}
                                className="w-full p-2 outline-none border border-[#ddd] bg-white focus:border-[#0066cc] focus:bg-[#f9fbff] text-justify"
                                style={{
                                    minHeight: '118mm',
                                    boxSizing: 'border-box',
                                    overflowWrap: 'anywhere',
                                    wordBreak: 'break-word',
                                    lineHeight: '1.2',
                                    fontFamily: 'Roboto Condensed, sans-serif',
                                    fontSize: '12pt',
                                    textAlign: 'justify',
                                    color: '#0f1c5a',
                                }}
                                dangerouslySetInnerHTML={{ __html: assetDescription || fieldData['asset-description'] || '' }}
                                ref={assetDescriptionRef}
                            />
                        </div>

                        {/* RIGHT — two equal fixed-height image boxes. Right edge
                            of this column sits 17mm from the right page edge,
                            in symmetry with the left column, automatically —
                            it's the right edge of the 176mm content zone. */}
                        <div style={{ width: '50%', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '2mm' }}>

                            {/* Photo 1 — fixed height */}
                            <div style={{ height: '58mm', flexShrink: 0 }}>
                                <input type="file" ref={fileInputRef} disabled={readOnly} onChange={handleImageChange} accept="image/*" className="hidden" />
                                <div
                                    onClick={!readOnly ? handleImageClick : undefined}
                                    onDragOver={!readOnly ? handleDragOver : undefined}
                                    onDragLeave={!readOnly ? handleDragLeave : undefined}
                                    onDrop={!readOnly ? handleDrop : undefined}
                                    style={{ width: '100%', height: '100%' }}
                                    className={`border border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden
          ${isDragging ? 'bg-[#e6f2ff] border-[#0066cc]' : 'bg-[#f5f5f5] border-[#999]'}`}
                                >
                                    {uploadedImage ? (
                                        <img src={uploadedImage} alt="Photo 1" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <>
                                            <div style={{ fontSize: '12pt', fontWeight: 'bold', color: '#888', marginBottom: '6px' }}>
                                                {isUploading ? "Uploading..." : "PHOTO NOT AVAILABLE"}
                                            </div>
                                            <div style={{ color: '#0066cc', fontSize: '10pt', fontWeight: 'bold' }}>
                                                [Drag and drop image here]
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Photo 2 — fixed height */}
                            <div style={{ height: '58mm', flexShrink: 0 }}>
                                <input type="file" ref={fileInputRef2} disabled={readOnly} onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (file) await uploadImageToServer2(file);
                                }} accept="image/*" className="hidden" />
                                <div
                                    onClick={!readOnly? () => fileInputRef2.current?.click(): undefined}
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging2(true); }}
                                    onDragLeave={() => setIsDragging2(false)}
                                    onDrop={async (e) => {
                                        e.preventDefault();
                                        setIsDragging2(false);
                                        const file = e.dataTransfer.files?.[0];
                                        if (file?.type.startsWith("image/")) await uploadImageToServer2(file);
                                    }}
                                    style={{ width: '100%', height: '100%' }}
                                    className={`border border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden
          ${isDragging2 ? 'bg-[#e6f2ff] border-[#0066cc]' : 'bg-[#f5f5f5] border-[#999]'}`}
                                >
                                    {uploadedImage2 ? (
                                        <img src={uploadedImage2} alt="Photo 2" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <>
                                            <div style={{ fontSize: '12pt', fontWeight: 'bold', color: '#888', marginBottom: '6px' }}>
                                                {isUploading2 ? "Uploading..." : "PHOTO NOT AVAILABLE"}
                                            </div>
                                            <div style={{ color: '#0066cc', fontSize: '10pt', fontWeight: 'bold' }}>
                                                [Drag and drop image here]
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                    {/* <div className="flex justify-between items-center mt-2 mb-1">
                        <h2 className="text-[13pt]" style={{ fontFamily: 'Roboto, sans-serif', fontWeight: 'bold', lineHeight: '1.2' }}>
                            5. LOR (List of Requirements) RAISED: [E-mail of LOR Attached]
                        </h2>
                        <div className="flex gap-1">
                            <button
                                onClick={addLorRow}
                                className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
                                style={{ fontSize: '12px' }}
                                title="Add row"
                            >
                                <Plus className="w-3 h-3" />
                            </button>
                            <button
                                onClick={removeLorRow}
                                className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
                                style={{ fontSize: '12px' }}
                                title="Remove row"
                            >
                                <Minus className="w-3 h-3" />
                            </button>
                        </div>
                    </div>

                    <table className="w-full border-collapse my-1.5" style={{ fontFamily: 'Roboto Condensed, sans-serif', fontSize: '10pt', color: '#5a0f1c' }}>
                        <tbody>
                            {lorRequirements.map((req, index) => (
                                <tr key={index}>
                                    <td className="border border-black align-top text-center" style={{ width: '25px', fontWeight: 'bold', backgroundColor: '#f0f0f0', padding: '0 6px' }}>
                                        {index * 2 + 1}.
                                    </td>
                                    <td className="border border-black align-top" style={{ padding: '0 6px' }}>
                                        <div
                                            contentEditable
                                            suppressContentEditableWarning
                                            onBlur={(e) => updateLorCell(index, 'left', e.currentTarget.innerHTML || '')}
                                            className="outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]"
                                            style={{ fontFamily: 'Roboto Condensed, sans-serif', padding: 0 }}
                                            dangerouslySetInnerHTML={{ __html: req.left }}
                                        />
                                    </td>
                                    <td className="border border-black align-top text-center" style={{ width: '25px', fontWeight: 'bold', backgroundColor: '#f0f0f0', padding: '0 6px' }}>
                                        {index * 2 + 2}.
                                    </td>
                                    <td className="border border-black align-top" style={{ padding: '0 6px' }}>
                                        <div
                                            contentEditable
                                            suppressContentEditableWarning
                                            onBlur={(e) => updateLorCell(index, 'right', e.currentTarget.innerHTML || '')}
                                            className="outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]"
                                            style={{ fontFamily: 'Roboto Condensed, sans-serif', padding: 0 }}
                                            dangerouslySetInnerHTML={{ __html: req.right }}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p className="mt-0" style={{ fontFamily: 'Times New Roman, serif', fontSize: '12pt', fontStyle: 'italic' }}>
                        Remark: Final findings will be released upon submission of the LOR.
                    </p> */}
                </div>
            </div>
        </div>
    );
});
MarineAboutLoss.displayName = 'MarineAboutLoss';
export default MarineAboutLoss;