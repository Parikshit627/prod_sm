import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Eye, Loader2, X, FileText } from "lucide-react";
import { CreateTempMarineReplicaResponse } from "../../MiscModule/services/misc-survey-wizard-service";
//kishore start
// Types & Interfaces
export interface TempReference {
  tempRefGenId: number;
  tempReferenceNo: string;
  createdBy: string;
  createdDtm: string;
}

export interface CreateTempReplicaPayload {
  cattleIntimationGenId: number;
  createdBy: string;
}

export interface CreateTempReplicaResponse {
  tempRefGenId: number;
  parentCattleIntimationGenId: number;
  tempReferenceNo: string;
}

export interface CreateTempMarineReplicaApiResponse {
  message: string;
  httpStatus: string;
  data: CreateTempReplicaResponse | null;
}

export interface TempReferenceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  cattleIntimationGenId: number;
  currentUser: string;
  referenceNo: string;
  productType: "MARINE" | "ENGINEERING" | "CATTLE";

miscSurveyWizardService: {
  createTempMarineReplica: (
    payload: CreateTempReplicaPayload
  ) => Promise<CreateTempMarineReplicaApiResponse>;

  getTempMarineReplicas: (
    parentId: number
  ) => Promise<TempReference[]>;

  createTempEngineeringReplica: (
    payload: CreateTempReplicaPayload
  ) => Promise<CreateTempMarineReplicaApiResponse>;

  getTempEngineeringReplicas: (
    parentId: number
  ) => Promise<TempReference[]>;

  createTempCattleReplica: (
    payload: CreateTempReplicaPayload
  ) => Promise<CreateTempMarineReplicaApiResponse>;

  getTempCattleReplicas: (
    parentId: number
  ) => Promise<TempReference[]>;
};

  toast?: {
    success: (message: string) => void;
    error: (message: string) => void;
  };
}

// Sub-component: Date Formatter Utility
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return dateString;
  }
};

// Sub-component: Empty State
const EmptyState: React.FC<{ onCreate: () => void; isCreating: boolean }> = ({
  onCreate,
  isCreating,
}) => (
  <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
    <div className="p-3 bg-blue-50 text-blue-600 rounded-full mb-3">
      <FileText className="w-8 h-8" />
    </div>
    <h3 className="text-base font-semibold text-gray-900 mb-1">
      No Temporary References Found
    </h3>
    <p className="text-sm text-gray-500 mb-4 max-w-sm">
      Click "Create Temporary Reference" to create the first one for this request.
    </p>
    <button
      onClick={onCreate}
      disabled={isCreating}
      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
    >
      {isCreating ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Plus className="w-4 h-4" />
      )}
      Create Temporary Reference
    </button>
  </div>
);

// Sub-component: Individual Item Row
const TempReferenceRow: React.FC<{
  item: TempReference;
  onOpen: (tempRefGenId: number) => void;
  disabled: boolean;
}> = ({ item, onOpen, disabled }) => (
  <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-xs transition-all">
    <div className="flex flex-col gap-1 min-w-0 pr-4">
      <span className="text-sm font-semibold text-gray-900 font-mono truncate">
        {item.tempReferenceNo}
      </span>
      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span>
          Created by:{" "}
          <span className="font-medium text-gray-700">{item.createdBy}</span>
        </span>
        <span className="text-gray-300">•</span>
        <span>{formatDate(item.createdDtm)}</span>
      </div>
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={() => onOpen(item.tempRefGenId)}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50 transition-colors shrink-0"
      aria-label={`Open temporary reference ${item.tempReferenceNo}`}
    >
      <Eye className="w-3.5 h-3.5" />
      Open
    </button>
  </div>
);

export const TempReferenceDialog: React.FC<TempReferenceDialogProps> = ({
  isOpen,
  onClose,
  cattleIntimationGenId,
  currentUser,
  referenceNo,
  productType, //abhi
  miscSurveyWizardService,
  toast,
}) => {
  const navigate = useNavigate();

  const [references, setReferences] = useState<TempReference[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Fetch temporary references
  const fetchTempReferences = useCallback(async () => {
    if (!cattleIntimationGenId) return;

    setIsLoading(true);

    try {
      const data =
        productType === "CATTLE"
          ? await miscSurveyWizardService.getTempCattleReplicas(
              cattleIntimationGenId,
            )
          : productType === "ENGINEERING"
            ? await miscSurveyWizardService.getTempEngineeringReplicas(
                cattleIntimationGenId,
              )
            : await miscSurveyWizardService.getTempMarineReplicas(
                cattleIntimationGenId,
              );

      setReferences(data || []);
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? error.message
          : "Failed to load temporary references.";

      toast ? toast.error(errorMsg) : console.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [cattleIntimationGenId, productType, miscSurveyWizardService, toast]);

  useEffect(() => {
    if (isOpen) {
      fetchTempReferences();
    }
  }, [isOpen, fetchTempReferences]);

  // Handle Create Action
  const handleCreateTempReference = async () => {
    setIsCreating(true);

    try {
      const payload: CreateTempReplicaPayload = {
        cattleIntimationGenId,
        createdBy: currentUser,
      };

      const response =
        productType === "CATTLE"
          ? await miscSurveyWizardService.createTempCattleReplica(payload)
          : productType === "ENGINEERING"
            ? await miscSurveyWizardService.createTempEngineeringReplica(
                payload,
              )
            : await miscSurveyWizardService.createTempMarineReplica(payload);

      console.log("Create Temp API Response:", response);

      if (response.httpStatus !== "OK" || !response.data) {
        toast?.error(
          response.message || "Failed to create temporary reference.",
        );
        return;
      }

      toast?.success(
        response.message || "Temporary Reference Created Successfully",
      );

      await fetchTempReferences();
    } catch (error: any) {
      console.log("FULL ERROR:", error);
      console.log("ERROR RESPONSE:", error?.response);
      console.log("ERROR DATA:", error?.response?.data);

      const errorMsg =
        error?.response?.data?.message ||
        error?.data?.message ||
        error?.message ||
        "Failed to create temporary reference.";

      toast?.error(errorMsg);
    } finally {
      setIsCreating(false);
    }
  };

  // Handle Open Action
  const handleOpenReference = (tempRefGenId: number) => {
    onClose();

    navigate(
      `/misc/${encodeURIComponent(referenceNo)}?cattleIntimationGenId=${cattleIntimationGenId}&tempRefGenId=${tempRefGenId}&readOnly=true`,
    );
  };
  if (!isOpen) return null;

  const isBusy = isLoading || isCreating;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[900px] bg-white rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-gray-100"
        style={{ width: "900px" }}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">
              {productType === "CATTLE"
                ? "Cattle Temporary References"
                : productType === "ENGINEERING"
                  ? "Engineering Temporary References"
                  : "Marine Temporary References"}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Create or open temporary references for this{" "}
              {productType === "CATTLE"
                ? "Cattle"
                : productType === "ENGINEERING"
                  ? "Engineering"
                  : "Marine"}{" "}
              Request.
            </p>
            <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
              <span className="text-amber-600">ℹ️</span>
              <p className="text-sm text-gray-700">
                <span className="font-semibold">
                  This{" "}
                  {productType === "CATTLE"
                    ? "Cattle"
                    : productType === "ENGINEERING"
                      ? "Engineering"
                      : "Marine"}{" "}
                  Request is Read-Only.
                </span>{" "}
                To make changes, first click{" "}
                <span className="font-semibold">
                  Create Temporary Reference
                </span>
                . After the Temporary Reference is created, click{" "}
                <span className="font-semibold">Open</span> to continue editing.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isBusy}
            className="p-1 text-gray-400 rounded-lg hover:text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Top Action Button (visible when list exists or loading) */}
          {references.length > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCreateTempReference}
                disabled={isBusy}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-xs"
              >
                {isCreating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                Create Temporary Reference
              </button>
            </div>
          )}

          {/* List or States */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
              <p className="text-sm font-medium">Loading references...</p>
            </div>
          ) : references.length === 0 ? (
            <EmptyState
              onCreate={handleCreateTempReference}
              isCreating={isCreating}
            />
          ) : (
            <div className="space-y-3">
              {references.map((item) => (
                <TempReferenceRow
                  key={item.tempRefGenId}
                  item={item}
                  onOpen={handleOpenReference}
                  disabled={isBusy}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TempReferenceDialog;
