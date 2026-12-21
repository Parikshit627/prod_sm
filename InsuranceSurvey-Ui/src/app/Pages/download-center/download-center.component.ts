import { Component, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';


interface Document {
    id: number;
    name: string;
    description: string;
    type: 'PDF' | 'DOCX' | 'XLSX';
    size: string;
    category: string;
    date: string;
    company: string;
    filePath: string;
}

@Component({
    selector: 'app-download-center',
    templateUrl: './download-center.component.html',
    styleUrls: ['./download-center.component.scss']

})
export class DownloadCenterComponent implements OnInit {
    searchQuery: string = '';
    selectedCompany: string = 'All Companies';
    selectedType: string = 'All Types';
    sortBy: string = 'Newest First';
    totalResults: number = 0;
    isMobile = window.innerWidth <= 768;

    stats = [
    {
        label: 'Total Forms',
        count: 44,
        icon: 'fas fa-file-pdf',
        color: 'stat-blue-text',
        bg: 'stat-blue-bg',
        sub: 'Available for download'
    },
    {
        label: 'Claim Forms',
        count: 38,
        icon: 'fas fa-file-invoice',
        color: 'stat-green-text',
        bg: 'stat-green-bg',
        sub: 'Standard claim documents'
    },
    {
        label: 'General Forms',
        count: 6,
        icon: 'fas fa-file-signature',
        color: 'stat-purple-text',
        bg: 'stat-purple-bg',
        sub: 'KYC, Spot, Affidavit'
    },
    {
        label: 'Companies',
        count: 10,
        icon: 'fas fa-building',
        color: 'stat-red-text',
        bg: 'stat-red-bg',
        sub: 'Insurance companies'
    }
];
    allDocuments: Document[] = [
        // Motor Claim Forms
        { id: 1, name: 'Motor Claim Form (NIC)', description: 'Standard claim form for motor insurance (NIC)', type: 'PDF', size: '420 KB', category: 'Claim Form', date: '2026-05-14', company: 'National Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/Motor Claim Form -NIC.pdf' },
        { id: 2, name: 'Motor Claim Form (NIA)', description: 'Standard claim form for motor insurance (NIA)', type: 'PDF', size: '475 KB', category: 'Claim Form', date: '2026-05-14', company: 'The New India Assurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM NIA -New.pdf' },
        { id: 3, name: 'Motor Claim Form (OIC)', description: 'Standard claim form for motor insurance (OIC)', type: 'PDF', size: '450 KB', category: 'Claim Form', date: '2026-05-14', company: 'The Oriental Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM OIC -New.pdf' },
        { id: 4, name: 'Motor Claim Form (UIIC)', description: 'Standard claim form for motor insurance (UIIC)', type: 'PDF', size: '460 KB', category: 'Claim Form', date: '2026-05-14', company: 'United India Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM UIIC -New.pdf' },
         { id:5, name: 'Motor Claim Form (ICICI)', description: 'Standard claim form for motor insurance (ICICI)', type: 'PDF', size: '450 KB', category: 'Claim Form', date: '2026-05-14', company: 'ICICI LOMBAARD INSURANCE', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM ICICI-New.pdf' },
        { id: 6, name: 'Motor Claim Form (IFFCO-TOKIO)', description: 'Standard claim form for motor insurance (IFFCO TOKIO)', type: 'PDF', size: '460 KB', category: 'Claim Form', date: '2026-05-14', company: 'IFFCO TOKIO GENERAL INSURANCE COMPANY LTD.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM IIFCO TOKIO-New.pdf' },
         { id: 7, name: 'Motor Claim Form (CHOLA)', description: 'Standard claim form for motor insurance (CHOLA)', type: 'PDF', size: '450 KB', category: 'Claim Form', date: '2026-05-14', company: 'CHOLAMANDALAM MS GENERAL INSURANCE COMPANY LIMITED', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM CHOLA -New.pdf' },
        { id: 8, name: 'Motor Claim Form (BAJAJ)', description: 'Standard claim form for motor insurance (BAJAJ)', type: 'PDF', size: '460 KB', category: 'Claim Form', date: '2026-05-14', company: 'Bajaj Allianz General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM BAJAJ-New.pdf' },
         { id: 9, name: 'Motor Claim Form (MAGMA)', description: 'Standard claim form for motor insurance (MAGMA)', type: 'PDF', size: '450 KB', category: 'Claim Form', date: '2026-05-14', company: 'MAGMA General Insurance Company Limited ', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM MAGMA -New.pdf' },
        { id: 10, name: 'Motor Claim Form (SBI)', description: 'Standard claim form for motor insurance (SBI)', type: 'PDF', size: '460 KB', category: 'Claim Form', date: '2026-05-14', company: 'SBI General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM SBI -New.pdf' },

        // Cattle Claim Forms
        { id:11, name: 'Cattle Claim Form (NIC)', description: 'Standard claim form for cattle insurance (NIC)', type: 'PDF', size: '380 KB', category: 'Claim Form', date: '2026-05-14', company: 'National Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/CATTLE CLAIM FORM (Rc)  NIC.pdf' },
        { id: 12, name: 'Cattle Claim Form (OIC)', description: 'Standard claim form for cattle insurance (OIC)', type: 'PDF', size: '390 KB', category: 'Claim Form', date: '2026-05-14', company: 'The Oriental Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/CATTLE CLAIM-FORM (Rc) OIC.pdf' },
        { id: 13, name: 'Cattle Claim Form (UIIC)', description: 'Standard claim form for cattle insurance (UIIC)', type: 'PDF', size: '385 KB', category: 'Claim Form', date: '2026-05-14', company: 'United India Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/CATTLE CLAIM-FORM (Rc) UIIC.pdf' },
        { id: 14, name: 'Cattle Claim Form (NIA)', description: 'Standard claim form for cattle insurance (NIA)', type: 'PDF', size: '395 KB', category: 'Claim Form', date: '2026-05-14', company: 'The New India Assurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/_CATTLE CLAIM-FORM (Rc) NIA.pdf' },
        { id: 15, name: 'Cattle Claim Form (BAJAJ)', description: 'Standard claim form for cattle insurance (BAJAJ)', type: 'PDF', size: '390 KB', category: 'Claim Form', date: '2026-05-14', company: 'Bajaj Allianz General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/CATTLE CLAIM FORM (Rc) BAJAJ.pdf' },
        { id: 16, name: 'Cattle Claim Form (SBI)', description: 'Standard claim form for cattle insurance (SBI)', type: 'PDF', size: '385 KB', category: 'Claim Form', date: '2026-05-14', company: 'SBI General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/CATTLE CLAIM FORM (Rc)  SBI.pdf' },
        { id: 17, name: 'Cattle Claim Form (ICICI)', description: 'Standard claim form for cattle insurance (ICICI)', type: 'PDF', size: '395 KB', category: 'Claim Form', date: '2026-05-14', company: 'ICICI LOMBAARD  INSURANCE', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Cattle claim form/CATTLE CLAIM FORM (Rc) ICICI.pdf' },

        // Machinery and EEI
        { id: 18, name: 'Machinery & EEI Claim Form (NIA)', description: 'Machinery Breakdown and EEI claim form (NIA)', type: 'PDF', size: '510 KB', category: 'Claim Form', date: '2026-05-14', company: 'The New India Assurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/Machinery-EEI CLAIM FORM NIA.pdf' },
        { id: 19, name: 'Machinery & EEI Claim Form (UIIC)', description: 'Machinery Breakdown and EEI claim form (UIIC)', type: 'PDF', size: '520 KB', category: 'Claim Form', date: '2026-05-14', company: 'United India Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/Machinery-EEI CLAIM-FORM UII.pdf' },
        { id: 20, name: 'Machinery & EEI Claim Form (NIC)', description: 'Machinery Breakdown and EEI claim form (NIC)', type: 'PDF', size: '505 KB', category: 'Claim Form', date: '2026-05-14', company: 'National Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/NIC Machinery-EEI CLAIM FORM.pdf' },
        { id: 21, name: 'Machinery & EEI Claim Form (OIC)', description: 'Machinery Breakdown and EEI claim form (OIC)', type: 'PDF', size: '515 KB', category: 'Claim Form', date: '2026-05-14', company: 'The Oriental Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/OIC-EEI Machine CLAIM FORM NIA.pdf' },
        { id: 22, name: 'Machinery & EEI Claim Form (ICICI)', description: 'Machinery Breakdown and EEI claim form (ICICI)', type: 'PDF', size: '395 KB', category: 'Claim Form', date: '2026-05-14', company: 'ICICI LOMBAARD  INSURANCE', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/Machinery-EEI CLAIM FORM ICICI.pdf' },
        { id: 23, name: 'Machinery & EEI Claim Form (IFFCO-TOKIO)', description: 'Machinery Breakdown and EEI claim form (IFFCO-TOKIO)', type: 'PDF', size: '505 KB', category: 'Claim Form', date: '2026-05-14', company: 'IFFCO TOKIO GENERAL INSURANCE COMPANY LTD.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/Machinery-EEI CLAIM FORM IFFCO.pdf' },
        { id: 24, name: 'Machinery & EEI Claim Form (SBI)', description: 'Machinery Breakdown and EEI claim form (SBI)', type: 'PDF', size: '515 KB', category: 'Claim Form', date: '2026-05-14', company: 'SBI General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Machinery and EEI/Machinery-EEI CLAIM FORM SBI.pdf' },

        // Marine Cargo
        { id: 25, name: 'Marine Cargo Claim Form (NIA)', description: 'Marine cargo transit claim form (NIA)', type: 'PDF', size: '430 KB', category: 'Claim Form', date: '2026-05-14', company: 'The New India Assurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM NIA.pdf' },
        { id: 26, name: 'Marine Cargo Claim Form (NIC)', description: 'Marine cargo transit claim form (NIC)', type: 'PDF', size: '425 KB', category: 'Claim Form', date: '2026-05-14', company: 'National Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM NIC.pdf' },
        { id: 27, name: 'Marine Cargo Claim Form (OIC)', description: 'Marine cargo transit claim form (OIC)', type: 'PDF', size: '435 KB', category: 'Claim Form', date: '2026-05-14', company: 'The Oriental Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM OIC.pdf' },
        { id: 28, name: 'Marine Cargo Claim Form (UIIC)', description: 'Marine cargo transit claim form (UIIC)', type: 'PDF', size: '440 KB', category: 'Claim Form', date: '2026-05-14', company: 'United India Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM UIIC.pdf' },

        { id: 29, name: 'Marine Cargo Claim Form (BAJAJ)', description: 'Marine cargo transit claim form (BAJAJ)', type: 'PDF', size: '430 KB', category: 'Claim Form', date: '2026-05-14', company: 'Bajaj Allianz General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM BAJAJ.pdf' },
        { id: 30, name: 'Marine Cargo Claim Form (ICICI)', description: 'Marine cargo transit claim form (ICICI)', type: 'PDF', size: '425 KB', category: 'Claim Form', date: '2026-05-14', company: 'ICICI LOMBAARD INSURANCE', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM ICICI.pdf' },
        { id: 31, name: 'Marine Cargo Claim Form (IFFCO)', description: 'Marine cargo transit claim form (IFFCO)', type: 'PDF', size: '435 KB', category: 'Claim Form', date: '2026-05-14', company: 'IFFCO TOKIO GENERAL INSURANCE COMPANY LTD.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM IFFCO.pdf' },
        { id: 32, name: 'Marine Cargo Claim Form (SBI)', description: 'Marine cargo transit claim form (SBI)', type: 'PDF', size: '440 KB', category: 'Claim Form', date: '2026-05-14', company: 'SBI General Insurance Company Limited', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Marine cargo Claim form/MARINE-CARGO  CLAIM-FORM SBI.pdf' },

        // Theft Claim Forms
        { id: 33, name: 'Burglary/Theft Claim Form (NIA)', description: 'Burglary and theft insurance claim form (NIA)', type: 'PDF', size: '480 KB', category: 'Claim Form', date: '2026-05-14', company: 'The New India Assurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Theft Claim Forms/Burglary-Theft  CLAIM-FORM NIA.pdf' },
        { id: 34, name: 'Burglary/Theft Claim Form (NIC)', description: 'Burglary and theft insurance claim form (NIC)', type: 'PDF', size: '475 KB', category: 'Claim Form', date: '2026-05-14', company: 'National Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Theft Claim Forms/Burglary-Theft CLAIM-FORM NIC.pdf' },
        { id:35, name: 'Burglary/Theft Claim Form (OIC)', description: 'Burglary and theft insurance claim form (OIC)', type: 'PDF', size: '485 KB', category: 'Claim Form', date: '2026-05-14', company: 'The Oriental Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Theft Claim Forms/Burglary-Theft CLAIM-FORM OIC.pdf' },
        { id: 36, name: 'Burglary/Theft Claim Form (UIIC)', description: 'Burglary and theft insurance claim form (UIIC)', type: 'PDF', size: '490 KB', category: 'Claim Form', date: '2026-05-14', company: 'United India Insurance Co. Ltd.', filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Theft Claim Forms/Burglary-Theft CLAIM-FORM UIIC.pdf' },


// Fire Claim Forms
{
    id: 43,
    name: 'Fire Claim Form (ICICI)',
    description: 'Standard fire insurance claim form (ICICI)',
    type: 'PDF',
    size: 'To be updated',
    category: 'Claim Form',
    date: '2026-12-10',
    company: 'ICICI LOMBAARD  INSURANCE',
    filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Fire Claim Forms/Fire Claim Form (ICICI).pdf'
},
{
    id: 44,
    name: 'Fire Claim Form (SBI)',
    description: 'Standard fire insurance claim form (SBI)',
    type: 'PDF',
    size: 'To be updated',
    category: 'Claim Form',
    date: '2026-12-10',
    company: 'SBI General Insurance Company Limited',
    filePath: 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Fire Claim Forms/Fire Claim Form (SBI).pdf'
},

        // General Forms
        { id: 37, name: 'Affidavit Format', description: 'Standard affidavit format for survey purposes', type: 'PDF', size: '210 KB', category: 'General Form', date: '2026-05-14', company: 'General Forms', filePath: 'assets/SurveyMaster Doc Format/General Forms/General Forms/Affidavit.pdf' },
        { id: 38, name: 'KYC Non-Individual Format', description: 'KYC format for non-individual entities', type: 'PDF', size: '230 KB', category: 'General Form', date: '2026-05-14', company: 'General Forms', filePath: 'assets/SurveyMaster Doc Format/General Forms/General Forms/KYC  Non-Individual Format.pdf' },
        { id: 39, name: 'KYC Non-Individual Format (Alt)', description: 'Alternative KYC format for non-individual entities', type: 'PDF', size: '235 KB', category: 'General Form', date: '2026-05-14', company: 'General Forms', filePath: 'assets/SurveyMaster Doc Format/General Forms/General Forms/KYC  Non-Individual Format (1).pdf' },
        { id: 40, name: 'Spot Format', description: 'Spot survey assessment format', type: 'PDF', size: '190 KB', category: 'General Form', date: '2026-05-14', company: 'General Forms', filePath: 'assets/SurveyMaster Doc Format/General Forms/General Forms/Spot-Format.pdf' },
        { id: 41, name: 'Statement Format', description: 'Standard statement recording format', type: 'PDF', size: '200 KB', category: 'General Form', date: '2026-05-14', company: 'General Forms', filePath: 'assets/SurveyMaster Doc Format/General Forms/General Forms/Statement-Format.pdf' },
        { id: 42, name: 'Workshop Settlement Format', description: 'Workshop settlement and repair format', type: 'PDF', size: '250 KB', category: 'General Form', date: '2026-05-14', company: 'General Forms', filePath: 'assets/SurveyMaster Doc Format/General Forms/General Forms/Workshop-Settlement.pdf' }
    ];

    filteredDocuments: any[] = [];
companies: string[] = [
    'All Companies',
    'The New India Assurance Co. Ltd.',
    'United India Insurance Co. Ltd.',
    'National Insurance Co. Ltd.',
    'The Oriental Insurance Co. Ltd.',
    'ICICI LOMBAARD  INSURANCE',
    'SBI General Insurance Company Limited',
    'General Forms'
];
    documentTypes: string[] = ['All Types', 'PDF', 'Claim Form', 'General Form'];

    constructor(
        private route: ActivatedRoute,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            if (params['q']) {
                this.searchQuery = params['q'];
            }
            this.filterDocuments();
        });
    }

    filterDocuments() {
        let docs = [...this.allDocuments];

        if (this.searchQuery) {
            const q = this.searchQuery.toLowerCase();
            docs = docs.filter(d =>
                d.name.toLowerCase().includes(q) ||
                d.description.toLowerCase().includes(q) ||
                d.category.toLowerCase().includes(q) ||
                d.company.toLowerCase().includes(q)
            );
        }

        if (this.selectedCompany !== 'All Companies') {
            docs = docs.filter(d => d.company === this.selectedCompany);
        }

        if (this.selectedType !== 'All Types') {
            docs = docs.filter(d => d.type === this.selectedType || d.category === this.selectedType);
        }

        // Advanced Sort Logic
        if (this.sortBy === 'Newest First') {
            docs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } else if (this.sortBy === 'Oldest First') {
            docs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        } else if (this.sortBy === 'Name A-Z') {
            docs.sort((a, b) => a.name.localeCompare(b.name));
        }

        // Group by company
        const grouped = docs.reduce((acc: any, doc) => {
            if (!acc[doc.company]) acc[doc.company] = [];
            acc[doc.company].push(doc);
            return acc;
        }, {});

        this.totalResults = docs.length;
        this.filteredDocuments = Object.keys(grouped).map(company => ({
            company,
            docs: grouped[company]
        }));
    }

    resetFilters() {
        this.searchQuery = '';
        this.selectedCompany = 'All Companies';
        this.selectedType = 'All Types';
        this.sortBy = 'Newest First';
        this.filterDocuments();
    }

    download(doc: Document) {
        if (!doc.filePath) {
            console.error('File path not found');
            return;
        }
        const link = document.createElement('a');
        link.href = doc.filePath;
        link.download = doc.name;
        link.click();
    }

    view(doc: Document) {
        if (doc.filePath) {
            window.open(doc.filePath, '_blank');
        }
    }

    share(doc: Document) {
        if (doc.filePath) {
            const subject = encodeURIComponent(`Insurance Document: ${doc.name}`);
            const body = encodeURIComponent(`Hello,\n\nPlease find the requested insurance document: ${doc.name}\n\nLink: ${window.location.origin}/${doc.filePath}\n\nBest regards,\nSurveyMaster Team`);
            window.location.href = `mailto:?subject=${subject}&body=${body}`;
        }
    }
    @HostListener('window:resize')
    onResize(): void {
        this.isMobile = window.innerWidth <= 768;
    }

    goBack(): void {
        this.router.navigate(['/']);
    }
}
