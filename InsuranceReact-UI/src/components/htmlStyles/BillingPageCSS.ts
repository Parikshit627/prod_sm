/**
 * SURVEYMASTER - Billing Page CSS Styles
 * Exported as a string constant for HTML export
 */

export const BILLING_PAGE_CSS = `/* ============================================
   SURVEYMASTER - Billing Page Styles
   Print-optimized invoice styling
   ============================================ */

/* Print Media Queries */
@media print {
  .no-print { 
    display: none !important; 
  }
  
  /* Hide everything except the page container during print */
  body * {
    visibility: hidden;
  }
  
  .page-container,
  .page-container * {
    visibility: visible;
  }
  
  .billing-page-wrapper {
    background: white !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  
  body { 
    background: white !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  
  .page-container {
    width: 210mm !important;
    max-height: 297mm !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    box-shadow: none !important;
    border: none !important;
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    page-break-after: avoid !important;
    page-break-inside: avoid !important;
    overflow: hidden !important;
  }
  
  .safe-zone {
    width: 202mm !important;
    max-height: 289mm !important;
    height: auto !important;
    margin: 4mm !important;
    overflow: hidden !important;
  }
  
  .bill-format-container {
    max-height: 281mm !important;
    overflow: hidden !important;
  }
  
  /* Prevent page breaks inside elements */
  .header, .top-block, .to-ship, .report, .items, .totals {
    page-break-inside: avoid !important;
  }
}

/* Billing Page Wrapper */
.billing-page-wrapper {
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  background: #f0f0f0;
  font-family: Arial, sans-serif;
  padding: 10px 0;
}

/* Back Button Container */
.back-button-container {
  width: 210mm;
  margin: 10px auto;
}

/* Tabs Container */
.tabs-container {
  width: 210mm;
  margin: 0 auto 10px auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tabs {
  display: flex;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px 4px 0 0;
}

.tab {
  padding: 10px 20px;
  cursor: pointer;
  border-right: 1px solid #ddd;
  font-weight: bold;
  transition: all 0.3s ease;
}

.tab:last-child {
  border-right: none;
}

.tab.active {
  background: #4a86e8;
  color: white;
}

.tab:hover:not(.active) {
  background: #e9e9e9;
}

/* CSV Buttons */
.csv-buttons {
  display: flex;
  gap: 8px;
}

.csv-button {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  width: 40px;
  height: 40px;
  transition: all 0.3s ease;
}

.download-csv {
  background: #28a745;
  color: white;
}

.download-csv:hover {
  background: #218838;
}

.upload-csv {
  background: #ffc107;
  color: #212529;
}

.upload-csv:hover {
  background: #e0a800;
}

/* Toolbar Container */
.toolbar-container {
  width: 210mm;
  margin: 0 auto 10px auto;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}

.toolbar-group {
  display: flex;
  align-items: center;
  padding: 0 8px;
  border-right: 1px solid #ccc;
}

.toolbar-group:last-child {
  border-right: none;
}

.toolbar select, .toolbar button {
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: white;
  font-size: 14px;
  transition: all 0.3s ease;
}

.toolbar button {
  cursor: pointer;
  min-width: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar button:hover {
  background: #e9e9e9;
}

/* Control Panel */
.control-panel {
  width: 210mm;
  margin: 0 auto 10px auto;
  background: #f5f7fb;
  border: 1px solid #d6dbe0;
  padding: 8px;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.control-panel h3 {
  margin: 0;
  font-size: 14px;
  color: #0f4a85;
}

.control-buttons {
  display: flex;
  gap: 8px;
}

/* Enhanced Features */
.enhanced-features {
  width: 210mm;
  margin: 0 auto 10px auto;
  display: none;
  background: #f9fbfd;
  border: 1px solid #d6dbe0;
  padding: 10px;
  border-radius: 4px;
}

.enhanced-features.active {
  display: block;
}

.feature-section {
  margin-bottom: 10px;
}

.feature-section h4 {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #0f4a85;
}

.feature-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.feature-item {
  display: flex;
  flex-direction: column;
}

.feature-item label {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 4px;
}

.feature-item input, .feature-item select {
  padding: 6px;
  border: 1px solid #d0d6db;
  border-radius: 4px;
  font-size: 12px;
}

/* Page Container */
.page-container {
  width: 210mm;
  min-height: 297mm;
  margin: 0 auto;
  background: white;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  border: 1px solid #ddd;
  position: relative;
}

.safe-zone {
  width: 202mm;
  min-height: 289mm;
  margin: 4mm;
  position: relative;
}

/* Bill Format Container */
.bill-format-container {
  width: 100%;
  height: 100%;
  padding: 4mm 6mm;
  box-sizing: border-box;
  font-family: 'Inter', 'Segoe UI', Roboto, Arial, sans-serif;
  background: #fff;
  font-size: 13px;
  line-height: 1.4;
}

/* Header */
.header {
  background: #f5f7fb;
  border: 1px solid #d6dbe0;
  border-top: 4px solid magenta;
  padding: 6px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  box-shadow: 0 1px 0 rgba(0,0,0,0.04);
  margin-bottom: 8px;
}

.logo {
  flex: 0 0 100px;
}

.logo-placeholder {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
}

.title-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.title {
  font-size: 32px;
  font-weight: 800;
  text-align: right;
  padding-right: 8px;
  color: #111;
  margin-bottom: 8px;
}

.inv-meta {
  text-align: right;
  font-weight: 600;
  padding-right: 8px;
  font-size: 13px;
}

.inv-no {
  color: #b21b23;
  font-weight: 800;
}

.inv-date {
  color: #0b66a2;
  display: block;
  margin-top: 4px;
}

/* Divider */
.divider-blue {
  height: 6px;
  background: #0f4a85;
  margin-top: 4px;
  border-radius: 2px;
  margin-bottom: 8px;
}

/* Top Block */
.top-block {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}

/* Consigner */
.consigner {
  flex: 1;
  border: 1px solid #d0d6db;
  background: #fff;
  box-sizing: border-box;
}

.consigner h3 {
  margin: 6px 8px 4px 8px;
  font-size: 13px;
  font-weight: 700;
  color: #111;
}

.consigner-content {
  padding: 0 8px 8px 8px;
  margin: 0;
  text-align: left;
  font-size: 13px;
  line-height: 1.35;
}

.consigner-content strong {
  font-weight: 700;
}

.gst {
  color: #a20b16;
  font-weight: 800;
}

.code-box {
  display: inline-block;
  min-width: 30px;
  border: 1px solid #ccc;
  padding: 2px 4px;
  text-align: center;
  margin-left: 6px;
  background: #fff;
  font-size: 12px;
}

/* QR Area */
.qr-area {
  width: 140px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.qr-box {
  width: 120px;
  height: 120px;
  border: 1px solid #d0d6db;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qr-placeholder {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qr-caption {
  font-size: 11px;
  color: #333;
}

/* To/Ship */
.to-ship {
  display: flex;
  gap: 8px;
  margin-top: 6px;
}

.box {
  flex: 1;
  border: 2px solid #c7cdd3;
  box-sizing: border-box;
  background: #fff;
}

.box .head {
  background: #efefef;
  padding: 6px;
  font-weight: 700;
  border-bottom: 1px solid #ddd;
  font-size: 13px;
}

.box .content {
  padding: 4px 8px;
  font-size: 13px;
}

.box a {
  color: #0856b6;
  text-decoration: none;
  font-weight: 700;
}

.small-label {
  font-weight: 700;
}

/* Report */
.report {
  margin-top: 6px;
  border-top: 4px solid #444;
  padding-top: 6px;
}

.report ul {
  margin: 0;
  padding-left: 18px;
}

.report li {
  margin: 4px 0;
  font-size: 13px;
}

.report li strong {
  width: 160px;
  display: inline-block;
  color: #0b4d84;
}

.date-loss {
  color: #b21b23;
  font-weight: 800;
}

/* Estimate Line */
.estimate-line {
  display: flex;
  justify-content: flex-end;
  gap: 18px;
  margin-top: 4px;
}

.estimate-box {
  background: #fbfbfb;
  padding: 6px 10px;
  border: 1px solid #e0e4e8;
  font-weight: 700;
  width: 200px;
  text-align: center;
}

/* Items */
.items {
  margin-top: 6px;
}

.items-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.items-header-title {
  font-weight: 700;
}

.items-header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.tax-mode-label {
  font-size: 11px;
  font-weight: 600;
}

/* Items Table */
.items-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.items-table th {
  background: #f7f9fc;
  font-weight: 700;
  border: 1px solid #e0e4e8;
  padding: 6px 4px;
}

.items-table td {
  border: 1px solid #e0e4e8;
  padding: 4px 4px;
  vertical-align: middle;
}

.items-table td input {
  width: 100%;
  border: none;
  outline: none;
  font-size: 12px;
  padding: 2px;
  margin: 0;
  background: transparent;
}

.items-table .dummy-data {
  color: #888;
  font-style: italic;
}

.right {
  text-align: right;
}

.left {
  text-align: left;
}

.center {
  text-align: center;
}

.price-col {
  font-weight: 700;
  color: #0f4a85;
}

/* Buttons */
.btn {
  background: #0f4a85;
  color: #fff;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  font-size: 11px;
}

.btn.ghost {
  background: transparent;
  color: #0f4a85;
  border: 1px solid #0f4a85;
}

.btn.tax-toggle {
  background: #0f4a85;
  color: white;
}

.btn.tax-toggle.inactive {
  background: #a20b16;
}

.icon-btn {
  background: #e9eef7;
  border: 1px solid #dbe7fb;
  padding: 2px 6px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
}

.icon-btn:hover {
  background: #d0dff5;
}

/* Totals */
.totals {
  margin-top: 6px;
  display: flex;
  gap: 12px;
}

.payment {
  flex: 1;
  border: 1px solid #d6dbe0;
  padding: 8px;
  box-sizing: border-box;
  font-size: 13px;
  background: #fff;
}

.summary {
  width: 320px;
  border: 1px solid #d6dbe0;
  padding: 4px;
  box-sizing: border-box;
  background: #fff;
}

.summary table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.summary td {
  padding: 1px 6px;
  vertical-align: middle;
}

.summary .label {
  text-align: left;
  color: #333;
}

.summary .value {
  text-align: right;
  font-weight: 700;
}

.summary tr {
  height: 18px;
}

.grand {
  font-size: 16px;
  font-weight: 900;
}

.round {
  background: #fff;
  padding: 1px 6px;
  border-radius: 3px;
}

.inwords {
  margin-top: 4px;
  font-style: italic;
  font-size: 12px;
  text-align: right;
  color: #333;
}

/* Footer */
.footer {
  margin-top: 8px;
  border-top: 1px solid #e6e9ec;
  padding-top: 4px;
  font-size: 12px;
}

.auth-signatory {
  text-align: left;
  font-size: 12px;
  margin-bottom: 2px;
  font-weight: 600;
}

/* Action Buttons */
.action-buttons {
  width: 210mm;
  margin: 10px auto 0 auto;
  display: flex;
  justify-content: space-between;
  padding: 0;
  box-sizing: border-box;
}

.btn-generate {
  background: #1a6b3a;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  font-size: 14px;
}

.btn-generate:hover {
  background: #155a30;
}

.btn-save {
  background: #0f4a85;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  font-size: 14px;
}

.btn-save:hover {
  background: #0d3d6f;
}

.btn-back {
  background: #6c757d;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  font-size: 14px;
}

.btn-back:hover {
  background: #5a6268;
}`;