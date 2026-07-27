import React, { useRef, useState } from "react";
import { FileDown, FileUp, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

interface MarineFormProps {
  formData: any;
  onInputChange: (field: string, value: string) => void;
  onBulkUpdate?: (data: Partial<any>) => void;
}

export function IncidentDetailMarineForm({
  formData,
  onInputChange,
  onBulkUpdate,
}: MarineFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fieldsMapping = [
    { label: "Consignor", key: "consignor" },
    { label: "Consignor Address", key: "consignorAddress" },
    { label: "Consignee", key: "consignee" },
    { label: "Consignee Address", key: "consigneeAddress" },
    { label: "Origin", key: "origin" },
    { label: "Destination", key: "destination" },
    { label: "Invoice No", key: "invoiceNo" },
    { label: "Invoice Date", key: "invoiceDate" },
    { label: "Invoice Amount", key: "invoiceAmount" },
    { label: "E-Way Bill Number", key: "eWayBillNumber" },
    { label: "E-Way Bill Validity", key: "eWayBillValidity" },
    { label: "E-Way Bill Type", key: "eWayBillType" },
    { label: "Transported By", key: "transportedBy" },
    { label: "Address / Contact", key: "addressContact" },
    { label: "BL / GR / LR Number", key: "blGrLrNumber" },
    { label: "Date Of Issue", key: "dateOfIssue" },
    { label: "Affreightment Doc Endorsed", key: "affreightmentDocEndorsed" },

    { label: "Destination (Final)", key: "destinationFinal" },
    { label: "Type Of Goods", key: "typeOfGoods" },
    { label: "Dispatch Of Goods On", key: "dispatchGoodsOn" },
    { label: "Date Of Loss", key: "dateOfLoss" },
    { label: "Place Of Loss", key: "placeOfLoss" },
    { label: "Spot Conducted", key: "spotConducted" },
    { label: "Spot Conducted By", key: "spotConductedBy" },
    { label: "Reached In The Town", key: "reachedInTown" },
    { label: "Arrival At Destination", key: "arrivalAtDestination" },
    { label: "Delivery / Examination", key: "deliveryExamination" },
    { label: "Total Items / Quantity", key: "totalItemsQuantity" },
    { label: "Entire Cargo Reached", key: "entireCargoReached" },
    { label: "Missing Cargo", key: "missingCargo" },
    { label: "Peril Of Loss", key: "perilOfLoss" },
    { label: "Nature Of Loss", key: "natureOfLoss" },
    { label: "Place Of Final Survey", key: "placeOfFinalSurvey" },
    { label: "FIR If Any", key: "firIfAny" },
    { label: "Witness If Any", key: "witnessIfAny" },
    { label: "Cause Of Loss (Detailed)", key: "causeOfLoss" },
    { label: "Representative At Survey", key: "representativeAtSurvey" },
    { label: "Representative Contact", key: "representativeContact" },

    { label: "Vehicle Detail 1", key: "vehicleDetail1" },
    { label: "Vehicle Number 1", key: "vehicleNumber1" },
    { label: "Registered On 1", key: "registeredOn1" },
    { label: "Permit Details 1", key: "permitDetails1" },
    { label: "Fitness Details 1", key: "fitnessDetails1" },
    { label: "Gross Vehicle Weight 1", key: "gvw1" },
    { label: "Unladen Weight 1", key: "ulw1" },
    { label: "Payload Capacity 1", key: "payloadCapacity1" },
    { label: "Other Details 1", key: "otherDetails1" },

    { label: "Vehicle Detail 2", key: "vehicleDetail2" },
    { label: "Vehicle Number 2", key: "vehicleNumber2" },
    { label: "Registered On 2", key: "registeredOn2" },
    { label: "Permit Details 2", key: "permitDetails2" },
    { label: "Fitness Details 2", key: "fitnessDetails2" },
    { label: "Gross Vehicle Weight 2", key: "gvw2" },
    { label: "Unladen Weight 2", key: "ulw2" },
    { label: "Payload Capacity 2", key: "payloadCapacity2" },
    { label: "Other Details 2", key: "otherDetails2" },

    { label: "Comment On Transit Clause", key: "commentOnTransitClause" },
    { label: "Carrier Roadworthiness", key: "carrierRoadworthiness" },
    { label: "Cargo Roadworthiness", key: "cargoRoadworthiness" },
    { label: "Exclusion & Breach Of Warranty", key: "exclusionBreachWarranty" },
  ];

  // 1. Download Protected Styled Excel Template (.xlsx)
  const handleDownloadTemplate = async () => {
    try {
      const workbook = new ExcelJS.Workbook();

      const worksheet = workbook.addWorksheet("Marine Incident Entry");

      worksheet.columns = [
        {
          header: "Field Name",
          key: "field",
          width: 40,
        },
        {
          header: "Value",
          key: "value",
          width: 60,
        },
      ];

      const headerRow = worksheet.getRow(1);

      headerRow.eachCell((cell) => {
        cell.font = {
          bold: true,
          color: { argb: "FFFFFFFF" },
        };

        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: "1F4E78",
          },
        };

        cell.alignment = {
          horizontal: "center",
        };

        cell.protection = {
          locked: true,
        };
      });

      fieldsMapping.forEach((field) => {
        const row = worksheet.addRow({
          field: field.label,
          value: "",
        });

        row.getCell(1).protection = {
          locked: true,
        };

        row.getCell(2).protection = {
          locked: false,
        };
      });

      worksheet.views = [
        {
          state: "frozen",
          ySplit: 1,
        },
      ];

      await worksheet.protect("allied_security", {
        selectLockedCells: true,
        selectUnlockedCells: true,
      });

      const buffer = await workbook.xlsx.writeBuffer();

      saveAs(new Blob([buffer]), "Marine_Incident_Template.xlsx");

      toast.success("Protected Excel template downloaded");
    } catch (error) {
      console.error(error);

      toast.error("Failed to generate template");
    }
  };

  // 2. Ingest, Parse, and Auto-Populate from Excel Upload
  const handleFileImport = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setIsProcessing(true);

    try {
      const workbook = new ExcelJS.Workbook();

      await workbook.xlsx.load(await file.arrayBuffer());

      const worksheet = workbook.getWorksheet(1);

      if (!worksheet) {
        throw new Error("Worksheet not found");
      }

      const parsedPayload: Record<string, string> = {};

      fieldsMapping.forEach((field, index) => {
        const rowNumber = index + 2;

        const value = worksheet.getCell(`B${rowNumber}`).value;

        parsedPayload[field.key] = value?.toString() || "";
      });

      console.log("Parsed Marine Payload", parsedPayload);

      if (onBulkUpdate) {
        onBulkUpdate(parsedPayload);
      } else {
        Object.entries(parsedPayload).forEach(([key, value]) => {
          onInputChange(key, value);
        });
      }

      toast.success("Marine Excel imported successfully");
    } catch (error) {
      console.error(error);

      toast.error("Failed to import Excel template");
    } finally {
      setIsProcessing(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-200 rounded-lg">
        {/* Left Side */}
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-blue-100">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Marine Excel Automation
            </h3>

            <p className="text-xs text-slate-500">
              Download template or import completed sheet
            </p>
          </div>
        </div>

        {/* Right Side Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadTemplate}
            className="
            h-9
            px-4
            border-blue-200
            text-blue-700
            hover:bg-blue-50
            hover:border-blue-300
            font-medium
          "
          >
            <FileDown className="w-4 h-4 mr-2" />
            Download Template
          </Button>

          <input
            type="file"
            ref={fileInputRef}
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileImport}
          />

          <Button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="
            h-9
            px-4
            bg-blue-600
            hover:bg-blue-700
            text-white
            font-medium
          "
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <FileUp className="w-4 h-4 mr-2" />
                Import Excel
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
