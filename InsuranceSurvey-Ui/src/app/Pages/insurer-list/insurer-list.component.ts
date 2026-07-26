import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

interface Insurer {
    no: number;
    logo: string;
    name: string;
    regNo: string;
    address: string;
    website: string;
    type: 'Government' | 'Private';
}

@Component({
    selector: 'app-insurer-list',
    templateUrl: './insurer-list.component.html',
    styleUrls: ['./insurer-list.component.scss']
})
export class InsurerListComponent implements OnInit {
    searchQuery: string = '';
    filterType: 'All' | 'Government' | 'Private' = 'All';
    totalResults: number = 0;
    sortBy: string = 'No';

    insurers: Insurer[] = [
        { no: 1, logo: 'assets/New_India_Assurance.svg.png', name: 'The New India Assurance Co. Ltd.', regNo: '190', address: '87, M.G. Road, Fort, Mumbai - 400001', website: 'newindia.co.in', type: 'Government' },
        { no: 2, logo: 'assets/United India Logo.png', name: 'United India Insurance Co. Ltd.', regNo: '545', address: '24, Whites Road, Chennai - 600014', website: 'uiic.co.in', type: 'Government' },
        { no: 3, logo: 'assets/images.jpg', name: 'The Oriental Insurance Co. Ltd.', regNo: '556', address: 'Oriental House, A-25/27, Asaf Ali Road, New Delhi - 110002', website: 'orientalinsurance.org.in', type: 'Government' },
        { no: 4, logo: 'assets/NIC logo.jpg', name: 'National Insurance Co. Ltd.', regNo: '58', address: 'Premises No.18-0374, Plot No.CBD-81, New Town, Kolkata - 700156', website: 'nationalinsurance.nic.co.in', type: 'Government' },
        /*
        { no: 5, logo: 'https://logo.clearbit.com/aicofindia.com', name: 'Agriculture Insurance Co. of India Ltd.', regNo: 'N/A', address: 'Plate B & C, 5th Floor, Block 1, East Kidwai Nagar, New Delhi- 110023', website: 'aicofindia.com', type: 'Government' },
        { no: 6, logo: 'https://logo.clearbit.com/ecgc.in', name: 'ECGC Ltd.', regNo: 'N/A', address: 'Express Towers, 10th Floor, Nariman Point, Mumbai - 400021', website: 'ecgc.in', type: 'Government' },
        { no: 7, logo: 'https://logo.clearbit.com/icicilombard.com', name: 'ICICI Lombard General Insurance Co. Ltd.', regNo: '115', address: 'ICICI Lombard House, 414, Veer Savarkar Marg, Prabhadevi, Mumbai - 400025', website: 'icicilombard.com', type: 'Private' },
        { no: 8, logo: 'https://logo.clearbit.com/bajajallianz.com', name: 'Bajaj Allianz General Insurance Co. Ltd.', regNo: '113', address: 'Bajaj Allianz House, Airport Road, Yerwada, Pune - 411006', website: 'bajajallianz.com', type: 'Private' },
        { no: 9, logo: 'https://logo.clearbit.com/tataaig.com', name: 'Tata AIG General Insurance Co. Ltd.', regNo: '108', address: 'Peninsula Business Park, Tower A, 15th Floor, G.K. Marg, Lower Parel, Mumbai - 400013', website: 'tataaig.com', type: 'Private' },
        { no: 10, logo: 'https://logo.clearbit.com/hdfcergo.com', name: 'HDFC ERGO General Insurance Co. Ltd.', regNo: '146', address: 'HDFC House, 1st Floor, 165-166 Backbay Reclamation, Churchgate, Mumbai - 400020', website: 'hdfcergo.com', type: 'Private' },
        { no: 11, logo: 'https://logo.clearbit.com/sbigeneral.in', name: 'SBI General Insurance Co. Ltd.', regNo: '144', address: 'Fulcrum Building, 9th Floor, A & B Wing, Sahar Road, Andheri (E), Mumbai - 400099', website: 'sbigeneral.in', type: 'Private' },
        { no: 12, logo: 'https://logo.clearbit.com/reliancegeneral.co.in', name: 'Reliance General Insurance Co. Ltd.', regNo: '103', address: '6th Floor, Oberoi Commerz, International Business Park, Goregaon (E), Mumbai - 400063', website: 'reliancegeneral.co.in', type: 'Private' },
        { no: 13, logo: 'https://logo.clearbit.com/godigit.com', name: 'Go Digit General Insurance Ltd.', regNo: '158', address: 'Ananta One (AR One), Pride Hotel Lane, Shivaji Nagar, Pune - 411005', website: 'godigit.com', type: 'Private' },
        { no: 14, logo: 'https://logo.clearbit.com/iffcotokio.co.in', name: 'IFFCO Tokio General Insurance Co. Ltd.', regNo: '106', address: 'IFFCO Tower II, 4th & 5th Floor, Plot No.3, Sector-29, Gurugram - 122001', website: 'iffcotokio.co.in', type: 'Private' },
        { no: 15, logo: 'https://logo.clearbit.com/cholainsurance.com', name: 'Cholamandalam MS General Insurance Co. Ltd.', regNo: '123', address: 'Dare House, 2nd Floor, NSC Bose Road, Parrys, Chennai - 600001', website: 'cholainsurance.com', type: 'Private' },
        { no: 16, logo: 'https://logo.clearbit.com/futuregenerali.in', name: 'Future Generali India Insurance Co. Ltd.', regNo: '133', address: 'Unit 801 & 802, Tower C, Embassy 247 Park, L.B.S. Marg, Vikhroli (W), Mumbai - 400083', website: 'futuregenerali.in', type: 'Private' },
        { no: 17, logo: 'https://logo.clearbit.com/universalsompo.com', name: 'Universal Sompo General Insurance Co. Ltd.', regNo: '142', address: 'Unit No.103, 1st Floor, Ackruti Star, MIDC, Andheri (E), Mumbai - 400093', website: 'universalsompo.com', type: 'Private' },
        { no: 18, logo: 'https://logo.clearbit.com/royalsundaram.in', name: 'Royal Sundaram General Insurance Co. Ltd.', regNo: '102', address: 'Vishranthi Melaram Towers, No.2/319, Rajiv Gandhi Salai (OMR), Karapakkam, Chennai - 600097', website: 'royalsundaram.in', type: 'Private' },
        { no: 19, logo: 'https://logo.clearbit.com/shriramgi.com', name: 'Shriram General Insurance Co. Ltd.', regNo: '137', address: 'E-8, EPIP, RIICO Industrial Area, Sitapura, Jaipur - 302022', website: 'shriramgi.com', type: 'Private' },
        { no: 20, logo: 'https://logo.clearbit.com/magmainsurance.com', name: 'Magma HDI General Insurance Ltd.', regNo: '149', address: 'Unit No.1B & 2B, 2nd Floor, Equinox Business Park, Tower 3, LBS Marg, Kurla (W), Mumbai - 400070', website: 'magmainsurance.com', type: 'Private' },
        { no: 21, logo: 'https://logo.clearbit.com/libertyinsurance.in', name: 'Liberty General Insurance Ltd.', regNo: '150', address: '10th Floor, Tower A, Peninsula Business Park, Ganpatrao Kadam Marg, Lower Parel, Mumbai - 400013', website: 'libertyinsurance.in', type: 'Private' },
        { no: 22, logo: 'https://logo.clearbit.com/rahejaqbe.com', name: 'Raheja QBE General Insurance Co. Ltd.', regNo: '141', address: '5th Floor, Windsor, C.S.T. Road, Kalina, Santacruz (E), Mumbai - 400098', website: 'rahejaqbe.com', type: 'Private' },
        { no: 23, logo: 'https://logo.clearbit.com/zunogi.com', name: 'Zuno General Insurance Ltd.', regNo: '159', address: 'Tower 3, Wing B, Kohinoor City Mall, Kohinoor City, Kirol Road, Kurla (W), Mumbai - 400070', website: 'zunogi.com', type: 'Private' },
        { no: 24, logo: 'https://logo.clearbit.com/kotakgeneral.com', name: 'Kotak Mahindra General Insurance Co. Ltd.', regNo: '152', address: '27 BKC, C 27, G Block, Bandra Kurla Complex, Bandra (E), Mumbai - 400051', website: 'kotakgeneral.com', type: 'Private' },
        { no: 25, logo: 'https://logo.clearbit.com/nivabupa.com', name: 'Niva Bupa Health Insurance Co. Ltd.', regNo: '145', address: 'C-9, 2nd Floor, Block-B, New Friends Colony, New Delhi - 110025', website: 'nivabupa.com', type: 'Private' },
        { no: 26, logo: 'https://logo.clearbit.com/careinsurance.com', name: 'Care Health Insurance Ltd.', regNo: '148', address: '5th Floor, 19, Jawaharlal Nehru Road, Kolkata - 700013', website: 'careinsurance.com', type: 'Private' },
        { no: 27, logo: 'https://logo.clearbit.com/starhealth.in', name: 'Star Health and Allied Insurance Co. Ltd.', regNo: '129', address: 'No.1, New Tank Street, Valluvar Kottam High Road, Nungambakkam, Chennai - 600034', website: 'starhealth.in', type: 'Private' }
        */
    ];

    filteredInsurers: Insurer[] = [];

    constructor(private router: Router) { }

    ngOnInit(): void {
        this.applyFilter();
    }

    applyFilter() {
        const q = this.searchQuery.toLowerCase();
        this.filteredInsurers = this.insurers.filter(i => {
            const matchesSearch = i.name.toLowerCase().includes(q) ||
                i.regNo.toLowerCase().includes(q) ||
                i.address.toLowerCase().includes(q) ||
                i.website.toLowerCase().includes(q);
            const matchesType = this.filterType === 'All' || i.type === this.filterType;
            return matchesSearch && matchesType;
        });

        if (this.sortBy === 'Name') {
            this.filteredInsurers.sort((a, b) => a.name.localeCompare(b.name));
        } else {
            this.filteredInsurers.sort((a, b) => a.no - b.no);
        }

        this.totalResults = this.filteredInsurers.length;
    }

    setFilter(type: 'All' | 'Government' | 'Private') {
        this.filterType = type;
        this.applyFilter();
    }

    goBack() {
        this.router.navigate(['/download-center']);
    }

    downloadCSV() {
        const headers = ['No.', 'Insurer Name', 'IRDAI Reg. No.', 'Registered Address', 'Website', 'Type'];
        // Use this.insurers instead of this.filteredInsurers to always download all companies
        const rows = this.insurers.map(i => [
            i.no,
            `"${i.name}"`,
            `"${i.regNo}"`,
            `"${i.address.replace(/"/g, '""')}"`,
            i.website,
            i.type
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', 'IRDAI_Registered_Insurers.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    getFormCount(insurerName: string): number {
        const q = insurerName.toLowerCase();
        // Since we don't have a shared service yet, we use a simple mapping based on the document names we know
        if (q.includes('new india')) return 5;
        if (q.includes('united india')) return 5;
        if (q.includes('national insurance')) return 5;
        if (q.includes('oriental insurance')) return 5;
        return 0;
    }

    getMotorClaimPath(insurerName: string): string | null {
        const q = insurerName.toLowerCase();
        if (q.includes('new india')) return 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM NIA -New.pdf';
        if (q.includes('united india')) return 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM UIIC -New.pdf';
        if (q.includes('national insurance')) return 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/Motor Claim Form -NIC.pdf';
        if (q.includes('oriental insurance')) return 'assets/SurveyMaster Doc Format/Claim Forms/Claim Forms/Motor Claim form/MOTOR-CLAIM-FORM OIC -New.pdf';
        return null;
    }

    downloadMotorForm(insurerName: string) {
        const path = this.getMotorClaimPath(insurerName);
        if (path) {
            const link = document.createElement('a');
            link.href = path;
            link.download = `Motor_Claim_Form_${insurerName.replace(/\s+/g, '_')}.pdf`;
            link.click();
        }
    }

    viewClaimForms(insurer: Insurer) {
        this.router.navigate(['/download-center'], { queryParams: { q: insurer.name } });
    }
}
