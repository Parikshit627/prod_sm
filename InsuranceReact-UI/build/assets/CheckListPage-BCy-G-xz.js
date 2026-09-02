import{R as x,u as ce,a as w,r as l,g as re,j as t,b as de,f as ge,Q as he,l as K}from"./index-B08i8vSK.js";const me=[["Claim Intimation","दावा सूचना"],["Policy","पॉलिसी","(Complete)","(पूर्ण)"],["Health-Certificate","स्वास्थ्य प्रमाणपत्र"],["Insured-Statement","बीमित का ब्यान"],["KYC","KYC","(PAN / AADHAAR)","(PAN / आधार)"],["NEFT","NEFT","(Bank A/c No. & IFSC)","(बैंक खाता संख्या एवं IFSC)"],["Bank-Letter","बैंक पत्र","(Loan Case)","(ऋण मामले के लिए)"],["Claim-Form","दावे का फॉर्म"],["Treatment History","उपचार का इतिहास","(Above 2 days)","(2 दिनों से अधिक)"],["Post-Mortem Report","पोस्ट-मार्टेम रिपोर्ट"],["Valuation-Report","मूल्यांकन रिपोर्ट"],["Panchnama","पंचनामा","(Aadhaar & Mob. No.)","(आधार व मोबाइल नंबर)"],["FIR","FIR","(if any)","(यदि कोई हो)"],["Discharge Voucher","डिस्चार्ज वाउचर"],["SC Certificate","SC प्रमाणपत्र"],["Tag No.","टैग संख्या","(Physical)","(भौतिक)"],["Photo / Video of Carcass","मृत पशु की फोटो / वीडियो"],["Relevant Evidence / Documents","संबंधित प्रमाण / दस्तावेज़"]],fe=x.memo(x.forwardRef(({onFieldChange:h,onFocus:E,currentFocusedElement:pe},Y)=>{const{refNo:A}=ce(),T=A?decodeURIComponent(A):"",i=w(e=>e.companyRegistration),n=w(e=>e.miscIntimation.cattleIntimationDetails),m=w(e=>e.incidentDetail.formData);console.log("[CheckListPage] Component rendering"),console.log("[CheckListPage] Company Registration from Redux:",i),console.log("[CheckListPage] Cattle Intimation Details from Redux:",n),console.log("[CheckListPage] Incident Form Data from Redux:",m);const[f,k]=l.useState(()=>{const e=n?.insuredName||"";return console.log("[CheckListPage] Initial Insured Name from Redux:",e),e}),[p,L]=l.useState(()=>{const e=n?.insuredAddress||"";return console.log("[CheckListPage] Initial Address from Redux:",e),e}),[u,N]=l.useState(()=>{const e=n?.insuredMobile||"";return console.log("[CheckListPage] Initial Contact No from Redux:",e),e}),[b,y]=l.useState(()=>{const e=m?.lossRevealedDate||"";return console.log("[CheckListPage] Initial Date & Time of Loss from Redux:",e),e}),[R,D]=l.useState(""),[P,M]=l.useState("1. Claim verified by: John Smith"),[J,U]=l.useState(""),[I,O]=l.useState(()=>me.map((e,s)=>({index:s+1,english:e[0],hindi:e[1],englishNote:e[2],hindiNote:e[3],state:0})));x.useEffect(()=>{console.log("[CheckListPage] Redux data changed, updating form fields..."),n?.insuredName&&!f&&(console.log("[CheckListPage] Setting Insured Name from Redux:",n.insuredName),k(n.insuredName)),n?.insuredAddress&&!p&&(console.log("[CheckListPage] Setting Address from Redux:",n.insuredAddress),L(n.insuredAddress)),n?.insuredMobile&&!u&&(console.log("[CheckListPage] Setting Contact No from Redux:",n.insuredMobile),N(n.insuredMobile)),m?.lossRevealedDate&&!b&&(console.log("[CheckListPage] Setting Date & Time of Loss from Redux:",m.lossRevealedDate),y(m.lossRevealedDate))},[n,m,f,p,u,b]),x.useImperativeHandle(Y,()=>({generatePdfBase64:async()=>{console.log("[CheckListPage] === PDF GENERATION START ===");const e=await re({element:'[data-tab="check-list"]',scale:2,quality:.95,margins:{top:8,right:8,bottom:8,left:8},orientation:"p",format:"a4",enableLogging:!0,logPrefix:"[CheckListPage]"});return console.log("[CheckListPage] PDF generation completed"),console.log("[CheckListPage] Result:",{fileSizeKB:e.fileSizeKB,fileSizeMB:e.fileSizeMB,pageCount:e.pageCount}),console.log("[CheckListPage] === PDF GENERATION COMPLETE ==="),e.base64},getCheckListData:()=>(console.log("[CheckListPage] getCheckListData() called"),console.log("[CheckListPage] Current state:",{insuredName:f,address:p,contactNo:u,dateTimeOfLoss:b,investigator:R,officeUse:P,rowsCount:I.length}),{insuredName:f,address:p,contactNo:u,dateTimeOfLoss:b,investigator:R,officeUse:P,rows:I}),loadCheckListData:e=>{console.log("[CheckListPage] loadCheckListData() called"),console.log("[CheckListPage] Data to load:",e),k(e.insuredName),L(e.address),N(e.contactNo),y(e.dateTimeOfLoss),D(e.investigator),M(e.officeContent);const s={"Claim Intimation":"claimIntimation",Policy:"policy","Health-Certificate":"healthCertificate","Insured-Statement":"insuredStatement",KYC:"kyc",NEFT:"neft","Bank-Letter":"bankLetter","Claim-Form":"claimForm","Treatment History":"treatmentHistory","Post-Mortem Report":"postMortemReport","Valuation-Report":"valuationReport",Panchnama:"panchnama",FIR:"fir","Discharge Voucher":"dischargeVoucher","SC Certificate":"scCertificate","Tag No.":"tagNo","Photo / Video of Carcass":"photoVideoCarcass","Relevant Evidence / Documents":"relevantEvidenceDocuments"};O(o=>o.map(c=>{const r=s[c.english];let d=0;return r&&e[r]===!0?(d=1,console.log(`[CheckListPage] Setting ${c.english} to TICK (state: 1)`)):r&&e[r]===!1&&(d=0,console.log(`[CheckListPage] Setting ${c.english} to BLANK (state: 0)`)),{...c,state:d}})),console.log("[CheckListPage] ✓ All checklist data loaded successfully")}}));const _=l.useCallback(e=>{O(s=>s.map(o=>{if(o.index===e){const c=(o.state+1)%3;return{...o,state:c}}return o}))},[]);l.useCallback((e,s)=>{alert(`Navigating to Document Gallery for:
Item ${e}: ${s}

This would open the document gallery in Survey Master's Photo Wizard.`)},[]);const q=e=>{k(e),h("check-list-insured-name",e)},W=e=>{L(e),h("check-list-address",e)},X=e=>{N(e),h("check-list-contact-no",e)},Z=e=>{y(e),h("check-list-date-time-loss",e)},ee=e=>{D(e),h("check-list-investigator",e)},te=e=>{M(e),h("check-list-office-use",e)},oe=l.useCallback((e,s)=>{const o=e.currentTarget.textContent||"";s(o)},[]),ae=l.useCallback(e=>{E(e.currentTarget)},[E]),ne=l.useRef(null);return x.useEffect(()=>{console.log("[CheckListPage] Generating QR code and injecting dynamic data into letterhead"),(async()=>{try{console.log("[CheckListPage] === LETTERHEAD DYNAMIC DATA INJECTION START ===");const s=g=>g?g.replace(/\bSurveyors\s*(?:&|and)\s*Loss\s*Assessors\b/gi,"").trim():null,o={name:s(i.fullName)||s(localStorage.getItem("fullName"))||"NA",title:"Surveyors & Loss Assessors",serviceType:i.service&&i.service.length>0?i.service.map(g=>g.toUpperCase()).join(" | "):localStorage.getItem("service")||"MISCELLANEOUS",licenseNumber:i.licenseNumber||"NA",licenseValidity:ge(i.licenseValidity)||"NA",registeredOffice:de(i,"[CheckListPage]")||"NA",mobile:i.phoneNo?`+91${i.phoneNo}`:localStorage.getItem("phoneNo")?`+91${localStorage.getItem("phoneNo")}`:"NA",email:i.emailId||localStorage.getItem("emailId")||localStorage.getItem("userName")||"NA",website:" "};console.log("[CheckListPage] Letterhead dynamic data extracted:"),console.log("  - Name:",o.name),console.log("  - Title:",o.title),console.log("  - Service Type:",o.serviceType),console.log("  - License:",o.licenseNumber,"Validity:",o.licenseValidity),console.log("  - Registered Office:",o.registeredOffice),console.log("  - Mobile:",o.mobile),console.log("  - Email:",o.email),console.log("[CheckListPage] Building QR code URL from multiple sources...");const c=window.location.hostname.includes("surveymaster"),r=c?"https://surveymaster.in":"https://motosurvey.in";console.log("[CheckListPage] Environment detection:"),console.log("  - Hostname:",window.location.hostname),console.log("  - Is Production:",c),console.log("  - Base URL:",r);const d=n?.assetDetail||"";console.log("[CheckListPage] assetNumber from Redux:",d);const v=localStorage.getItem("companyGenId")||"";console.log("[CheckListPage] companyGenId from localStorage:",v);const j=T||n?.referenceNo||"";console.log("[CheckListPage] referenceNo from URL (decoded):",T),console.log("[CheckListPage] referenceNo final value:",j);const z=new URLSearchParams(window.location.search),S=z.get("cattleIntimationGenId")||z.get("insuranceGenId")||n?.metaData?.cattleIntimationGenId?.toString()||n?.insuranceGenId||"";console.log("[CheckListPage] insuranceGenId from URL/Redux:",S);const F=`${r}/misc/photowizardView?assetNumber=${encodeURIComponent(d)}&companyGenId=${encodeURIComponent(v)}&referenceNo=${encodeURIComponent(j)}&insuranceGenId=${encodeURIComponent(S)}`;console.log("[CheckListPage] === QR CODE URL CONSTRUCTED ==="),console.log("[CheckListPage] Final QR Code URL:",F),console.log("[CheckListPage] URL Parameters:"),console.log("  - assetNumber:",d),console.log("  - companyGenId:",v),console.log("  - referenceNo:",j),console.log("  - insuranceGenId:",S);const se=await he.toDataURL(F,{width:130,margin:1,color:{dark:"#000000",light:"#FFFFFF"}});console.log("[CheckListPage] ✓ QR Code generated successfully");let a=K.data.letterheadHtml;const ie=/<span[^>]*>QR Code<br \/>\(130x130px\)<\/span>/i,V=`<img src="${se}" alt="QR Code" style="width: 130px; height: 130px; display: block;" />`;console.log("[CheckListPage] Attempting to replace QR code placeholder...");const le=a.includes("QR Code");a=a.replace(ie,V);const G=a.includes("data:image/png;base64");console.log("[CheckListPage] QR Code placeholder found before replace:",le),console.log("[CheckListPage] QR Code image found after replace:",G),G?console.log("[CheckListPage] ✓ QR Code injected successfully"):(console.error("[CheckListPage] ✗ QR Code replacement failed - trying alternative method..."),a=a.replace(/QR Code<br \/>\(130x130px\)/i,V)),console.log("[CheckListPage] Attempting to replace logo placeholder...");const C=i.logoBase64;if(console.log("[CheckListPage] Logo base64 available:",!!C),console.log("[CheckListPage] Logo base64 length:",C?C.length:0),C){const g=/<span[^>]*>Company Logo<br \/>\(130x130px\)<\/span>/i,B=`
    <img
      src="data:image/png;base64,${C}"
      alt="Company Logo"
      style="
        width: 130px;
        height: 130px;
        display: block;
        object-fit: contain;
        border-radius: 4px;
      "
    />
  `;console.log("[CheckListPage] Logo placeholder regex:",g);const Q=a.includes("Company Logo");a=a.replace(g,B);const $=a.match(/data:image\/png;base64.*Company Logo.*alt/i)===null&&a.includes("Company Logo<br />")===!1;console.log("[CheckListPage] Logo placeholder found before replace:",Q),console.log("[CheckListPage] Logo image injected (no placeholder remaining):",$),!Q||$?console.log("[CheckListPage] ✓ Company logo injected successfully"):(console.error("[CheckListPage] ✗ Logo replacement failed - trying alternative method..."),a=a.replace(/Company Logo<br \/>\(130x130px\)/i,B))}else console.warn("[CheckListPage] ⚠ No logo base64 data available in Redux - keeping placeholder");console.log('[CheckListPage] Replacing name: "COMPANY_NAME" → "'+o.name+'"'),a=a.replace("COMPANY_NAME",o.name),console.log('[CheckListPage] Replacing title: "Surveyor & Loss Assessor" → "'+o.title+'"'),a=a.replace(/Surveyor & Loss Assessor/g,o.title),console.log('[CheckListPage] Replacing service type: "MISCELLANEOUS" → "'+o.serviceType+'"'),a=a.replace(/MISCELLANEOUS/g,o.serviceType.toUpperCase());const H=`${o.licenseNumber} Validity: ${o.licenseValidity}`;console.log('[CheckListPage] Replacing license: "432432 Validity: December 9, 2025" → "'+H+'"'),a=a.replace("432432 Validity: December 9, 2025",H),console.log('[CheckListPage] Replacing address: "Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar" → "Reg. Off: '+o.registeredOffice+'"'),a=a.replace("Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar","Reg. Off: "+o.registeredOffice),console.log('[CheckListPage] Replacing mobile: "Mob: +918448601233" → "Mob: '+o.mobile+'"'),a=a.replace("Mob: +918448601233","Mob: "+o.mobile),console.log('[CheckListPage] Replacing email: "Email: atazir2018@gmail.com" → "Email: '+o.email+'"'),a=a.replace("Email: atazir2018@gmail.com","Email: "+o.email),o.website&&(console.log('[CheckListPage] Replacing website: "www.yourwebsite.com" → "'+o.website+'"'),a=a.replace("www.yourwebsite.com",o.website)),console.log("[CheckListPage] === ALL DYNAMIC DATA INJECTED SUCCESSFULLY ==="),U(a)}catch(s){console.error("[CheckListPage] ✗ Error generating dynamic letterhead:",s),U(K.data.letterheadHtml)}})()},[i,n]),t.jsxs("div",{className:"w-full h-full","data-tab":"check-list",style:{width:"210mm",minHeight:"297mm",padding:"4mm 17mm",background:"white"},children:[t.jsx("style",{children:`
        /* Enhanced Check-List Page Styles - No Scrollbars */
        .checklist-page-wrapper {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #333;
          font-size: 10pt;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .checklist-content {
          width: 100%;
          padding-top: 2mm;
        }

        /* Information Table - Compact */
        .info-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 3mm;
          font-size: 9.5pt;
        }

        .info-table td {
          border: 1px solid #666;
          padding: 3px 6px;
          vertical-align: middle;
          height: 22px;
        }

        .info-label {
          width: 42%;
          background: linear-gradient(to right, #f8f9fa 0%, #f0f0f0 100%);
          font-weight: 600;
          color: #2c3e50;
          font-size: 11pt;
        }

        .info-field {
          width: 58%;
          background: white;
        }

        .info-field input {
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          font-family: inherit;
          font-size: 11.5pt;
          padding: 1px 3px;
          color: #1a1a1a;
        }

        .info-field input:focus {
          background: #fffbf0;
        }

        /* Title - No Border */
        .checklist-title {
          text-align: center;
          font-size: 14pt;
          font-weight: 700;
          margin: 3mm 0 3mm 0;
          color: #1a1a1a;
          text-transform: uppercase;
          letter-spacing: 1.2px;
        }

        /* Checklist Table - Compact */
        .checklist-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        .checklist-table th,
        .checklist-table td {
          border: 1px solid #666;
          padding: 0;
          vertical-align: middle;
          height: 24px;
        }

        .checklist-table th {
          background: linear-gradient(to bottom, #f5f5f5 0%, #e8e8e8 100%);
          font-weight: 600;
          font-size: 10pt;
          color: #1a1a1a;
          text-align: center;
          padding: 3px;
        }

        /* Column widths - Optimized */
        .checkbox-col {
          width: 42px;
          text-align: center;
        }

        .number-col {
          width: 36px;
          text-align: center;
          font-weight: 600;
          font-size: 9.5pt;
        }

        .english-col {
          width: calc((100% - 120px) * 0.5);
          padding: 2px 6px !important;
        }

        .hindi-col {
          width: calc((100% - 120px) * 0.5);
          padding: 2px 6px !important;
        }

        .eye-col {
          width: 42px;
          text-align: center;
        }

        /* Checkbox styling - Enhanced */
        .tri-checkbox {
          width: 22px;
          height: 22px;
          border: 1.8px solid #555;
          border-radius: 3px;
          background: white;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 12px;
          cursor: pointer;
          margin: 0;
          padding: 0;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }

        .tri-checkbox:hover {
          border-color: #2563eb;
          transform: scale(1.08);
          box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
        }

        .tri-checkbox.blank {
          color: transparent;
        }

        .tri-checkbox.tick {
          color: #16a34a;
          border-color: #16a34a;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
        }

        .tri-checkbox.cross {
          color: #dc2626;
          border-color: #dc2626;
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
        }

        /* Eye Icon - Enhanced */
        .eye-icon {
          width: 22px;
          height: 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #4b5563;
          cursor: pointer;
          border: none;
          background: transparent;
          font-size: 14px;
          padding: 0;
          border-radius: 3px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .eye-icon:hover {
          color: #2563eb;
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
          transform: scale(1.15);
        }

        /* Row content - Enhanced */
        .row-content {
          display: inline-block;
          line-height: 1.3;
          font-size: 9.5pt;
        }

        .main-text {
          color: #1a1a1a;
          font-weight: 500;
        }

        .bracket-note {
          font-style: italic;
          color: #4b5563;
          font-size: 8.5pt;
          font-weight: 400;
        }

        /* Office Use Area - Compact */
        .office-use {
          width: 100%;
          min-height: 65px;
          border: 1.5px solid #666;
          margin-top: 3mm;
          position: relative;
          background: #fafafa;
          padding: 6px;
          padding-top: 20px;
          display: flex;
          flex-direction: column;
        }

        .office-label {
          position: absolute;
          top: 5px;
          left: 6px;
          font-size: 9.5pt;
          font-weight: 600;
          color: #1a1a1a;
          background: #fafafa;
          padding: 0 3px;
          z-index: 2;
        }

        .office-content {
          width: 100%;
          min-height: 40px;
          border: none;
          background: transparent;
          font-family: inherit;
          font-size: 9.5pt;
          color: #1a1a1a;
          resize: vertical;
          outline: none;
          line-height: 1.4;
          padding: 2px;
          overflow-y: auto;
        }

        /* Remove all scrollbars */
        * {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        
        *::-webkit-scrollbar {
          display: none;
        }

        /* Print styles */
        @media print {
          .office-content {
            border: none !important;
            background: transparent !important;
            box-shadow: none !important;
          }

          .info-field input {
            border: none !important;
            background: transparent !important;
          }
          
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }

        /* Enhanced visual polish */
        .checklist-table tbody tr:hover {
          background: rgba(59, 130, 246, 0.02);
        }

        .info-table tr:hover .info-field {
          background: #fffbf0;
        }
      `}),t.jsxs("div",{className:"w-full h-full flex flex-col bg-white",children:[t.jsx("div",{className:"mb-1",children:t.jsx("div",{className:"w-full mb-1",style:{all:"initial",display:"block",width:"100%",marginBottom:"4px"},dangerouslySetInnerHTML:{__html:J}})}),t.jsx("div",{className:"checklist-page-wrapper",children:t.jsxs("div",{className:"checklist-content",ref:ne,children:[t.jsx("table",{className:"info-table",children:t.jsxs("tbody",{children:[t.jsxs("tr",{children:[t.jsx("td",{className:"info-label",children:"Insured Name / बीमाधारक का नाम:"}),t.jsx("td",{className:"info-field",children:t.jsx("input",{type:"text",value:f,onChange:e=>q(e.target.value),placeholder:"Enter insured name"})})]}),t.jsxs("tr",{children:[t.jsx("td",{className:"info-label",children:"Address / पता:"}),t.jsx("td",{className:"info-field",children:t.jsx("input",{type:"text",value:p,onChange:e=>W(e.target.value),placeholder:"Enter address"})})]}),t.jsxs("tr",{children:[t.jsx("td",{className:"info-label",children:"Contact No. / संपर्क नंबर:"}),t.jsx("td",{className:"info-field",children:t.jsx("input",{type:"text",value:u,onChange:e=>X(e.target.value),placeholder:"Enter contact number"})})]}),t.jsxs("tr",{children:[t.jsx("td",{className:"info-label",children:"Date & Time of Loss / तिथि एवं समय:"}),t.jsx("td",{className:"info-field",children:t.jsx("input",{type:"text",value:b,onChange:e=>Z(e.target.value),placeholder:"Enter date and time"})})]}),t.jsxs("tr",{children:[t.jsx("td",{className:"info-label",children:"Investigator / जाँचकर्ता का नाम:"}),t.jsx("td",{className:"info-field",children:t.jsx("input",{type:"text",value:R,onChange:e=>ee(e.target.value),placeholder:"Enter investigator name"})})]})]})}),t.jsx("div",{className:"checklist-title",children:"CATTLE-CLAIM CHECKLIST"}),t.jsxs("table",{className:"checklist-table",children:[t.jsx("thead",{children:t.jsxs("tr",{children:[t.jsx("th",{className:"checkbox-col",children:"State"}),t.jsx("th",{className:"number-col",children:"No."}),t.jsx("th",{className:"english-col",children:"English"}),t.jsx("th",{className:"hindi-col",children:"Hindi"})]})}),t.jsx("tbody",{children:I.map(e=>t.jsxs("tr",{children:[t.jsx("td",{className:"checkbox-col",children:t.jsx("button",{type:"button",className:`tri-checkbox ${e.state===0?"blank":e.state===1?"tick":"cross"}`,onClick:()=>_(e.index),title:"Click to cycle: Blank → Tick → Cross",children:e.state===1?"✓":e.state===2?"✕":""})}),t.jsx("td",{className:"number-col",children:e.index}),t.jsx("td",{className:"english-col",children:t.jsxs("div",{className:"row-content",children:[t.jsx("span",{className:"main-text",children:e.english}),e.englishNote&&t.jsxs("span",{className:"bracket-note",children:[" ",e.englishNote]})]})}),t.jsx("td",{className:"hindi-col",children:t.jsxs("div",{className:"row-content",children:[t.jsx("span",{className:"main-text",children:e.hindi}),e.hindiNote&&t.jsxs("span",{className:"bracket-note",children:[" ",e.hindiNote]})]})})]},e.index))})]}),t.jsxs("div",{className:"office-use",children:[t.jsx("div",{className:"office-label",children:"For office use only."}),t.jsx("div",{className:"office-content",contentEditable:!0,suppressContentEditableWarning:!0,onFocus:ae,onBlur:e=>oe(e,te),dangerouslySetInnerHTML:{__html:P},"data-placeholder":"Enter office notes here..."})]})]})})]})]})}));fe.displayName="CheckListPage";export{fe as default};
