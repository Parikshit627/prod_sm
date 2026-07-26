/**
 * Company Helper Functions
 * 
 * Shared utilities for building company-related data (office address, etc.)
 * across multiple pages (CoverPage, CheckListPage, AboutClaimPage).
 */

interface CompanyRegistrationData {
    location?: string;
    landMark?: string;
    district?: string;
    state?: string;
    pinCode?: number;
}

/**
 * Indian state code to full state name mapping.
 * Covers all 28 states, 8 union territories, and common abbreviations.
 * Used to resolve state codes (e.g. "DL") into display names (e.g. "Delhi").
 */
const STATE_CODE_MAP: Record<string, string> = {
    // States
    'AP': 'Andhra Pradesh',
    'AR': 'Arunachal Pradesh',
    'AS': 'Assam',
    'BR': 'Bihar',
    'CG': 'Chhattisgarh',
    'CT': 'Chhattisgarh',
    'GA': 'Goa',
    'GJ': 'Gujarat',
    'HR': 'Haryana',
    'HP': 'Himachal Pradesh',
    'JH': 'Jharkhand',
    'JK': 'Jammu and Kashmir',
    'KA': 'Karnataka',
    'KL': 'Kerala',
    'MP': 'Madhya Pradesh',
    'MH': 'Maharashtra',
    'MN': 'Manipur',
    'ML': 'Meghalaya',
    'MZ': 'Mizoram',
    'NL': 'Nagaland',
    'OD': 'Odisha',
    'OR': 'Odisha',
    'PB': 'Punjab',
    'RJ': 'Rajasthan',
    'SK': 'Sikkim',
    'TN': 'Tamil Nadu',
    'TS': 'Telangana',
    'TG': 'Telangana',
    'TR': 'Tripura',
    'UK': 'Uttarakhand',
    'UA': 'Uttarakhand',
    'UP': 'Uttar Pradesh',
    'WB': 'West Bengal',
    // Union Territories
    'AN': 'Andaman and Nicobar Islands',
    'CH': 'Chandigarh',
    'DD': 'Dadra and Nagar Haveli and Daman and Diu',
    'DN': 'Dadra and Nagar Haveli and Daman and Diu',
    'DL': 'Delhi',
    'LD': 'Lakshadweep',
    'LA': 'Ladakh',
    'PY': 'Puducherry',
};

/**
 * Resolves a state value to its full name.
 * If the value is a known state code (e.g. "DL"), returns the full name ("Delhi").
 * If the value is already a full name or unrecognized, returns it as-is.
 *
 * @param stateValue - The state string from the API (could be a code like "DL" or a name like "Delhi")
 * @param logPrefix - Optional prefix for console logs
 * @returns The resolved full state name
 */
const resolveStateName = (stateValue: string, logPrefix: string = '[companyHelpers]'): string => {
    const upperValue = stateValue.trim().toUpperCase();
    const resolved = STATE_CODE_MAP[upperValue];
    if (resolved) {
        console.log(`${logPrefix} State code "${stateValue}" resolved to "${resolved}"`);
        return resolved;
    }
    console.log(`${logPrefix} State value "${stateValue}" is not a known code, using as-is`);
    return stateValue;
};

/**
 * Builds a full registered office address from company registration data.
 * Joins available fields (location, landMark, district, state, pinCode) with commas.
 *
 * @param companyRegistration - The company registration object from Redux state
 * @param logPrefix - Optional prefix for console logs (e.g. '[CoverPage]', '[CheckListPage]')
 * @returns The assembled address string, or null if no fields are available
 *
 * @example
 * buildOfficeAddress({ location: '126, Jasola', district: 'South Delhi', state: 'Delhi', pinCode: 110025 })
 * // "126, Jasola, South Delhi, Delhi, 110025"
 */
export const buildOfficeAddress = (
    companyRegistration: CompanyRegistrationData,
    logPrefix: string = '[companyHelpers]'
): string | null => {
    console.log(`${logPrefix} buildOfficeAddress called`);
    console.log(`${logPrefix} Input companyRegistration fields:`, {
        location: companyRegistration.location,
        landMark: companyRegistration.landMark,
        district: companyRegistration.district,
        state: companyRegistration.state,
        pinCode: companyRegistration.pinCode,
    });

    const parts: string[] = [];
    if (companyRegistration.location) parts.push(companyRegistration.location);
    if (companyRegistration.landMark) parts.push(companyRegistration.landMark);
    // if (companyRegistration.district) parts.push(companyRegistration.district);
    if (companyRegistration.state) {
        const resolvedState = resolveStateName(companyRegistration.state, logPrefix);
        console.log(`${logPrefix} State resolved: "${companyRegistration.state}" → "${resolvedState}"`);
        parts.push(resolvedState);
    }
    if (companyRegistration.pinCode) parts.push(companyRegistration.pinCode.toString());
    parts.push("India")

    const address = parts.length > 0 ? parts.join(', ') : null;
    console.log(`${logPrefix} Built address:`, address);
    return address;
};