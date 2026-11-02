/**
 * Field Registry — the single source of truth for "what can we extract".
 *
 * Adding a new field to the app = adding one entry here. No other file
 * needs to change. The extraction engine is completely generic: it only
 * knows about labels, value shapes and relative priority.
 *
 * FieldSpec
 * ---------
 * key        : machine name used in the output JSON / form state
 * label      : human label shown in the UI
 * type       : 'id' | 'name' | 'phone' | 'date' | 'amount' | 'text'
 * aliases    : strings that appear as the label in an email.
 *              Matched case-insensitively, whitespace-flexible, and never
 *              in the middle of a word (so "claim no" does not match
 *              "claimant", and "policy no" does not match "policy number").
 * weakAliases: aliases that are less reliable (score lower).
 * shape      : the shape the VALUE must have. Used both to validate a
 *              candidate and to trim trailing noise ("... 12345 ;", "...").
 * maxTokens  : soft cap on how many whitespace-separated tokens the value
 *              may span (guards against runaway captures).
 * priority   : higher wins when the same token is claimed by 2 fields
 *              (e.g. a 10 digit phone must not become a policy number).
 * unit       : optional display unit.
 */

/** @typedef {'id'|'name'|'phone'|'date'|'amount'|'text'} FieldType */

/**
 * @typedef {Object} FieldSpec
 * @property {string} key
 * @property {string} label
 * @property {FieldType} type
 * @property {string[]} aliases
 * @property {string[]} [weakAliases]
 * @property {RegExp} shape
 * @property {RegExp} [stripPrefix]  leading boilerplate ("Rs", "INR") removed before matching
 * @property {number} [maxTokens]
 * @property {number} [priority]
 * @property {string} [unit]
 */

/** @type {FieldSpec[]} */
export const FIELDS = [
  {
    key: "policyNumber",
    label: "Policy Number",
    type: "id",
    priority: 90,
    aliases: [
      "policy no",
      "policy number",
      "policy num",
      "policy no.",
      "pol no",
      "pol. no",
      "पॉलिसी नं",
      "पॉलिसी नम्बर",
      "पॉलिसी नंबर",
    ],
    shape: /^[A-Z0-9][A-Z0-9/-]{4,29}$/i,
    maxTokens: 3,
  },
  {
    key: "claimNumber",
    label: "Claim Number",
    type: "id",
    priority: 90,
    aliases: [
      "claim no",
      "claim number",
      "claim num",
      "claim id",
      "odh no",
      "दावा नं",
      "ओ डी एच नं",
      "ओ डी एच नंबर",
    ],
    // "Reference Number" is a decent but weaker signal for the claim number
    // (seen in United India letters).
    weakAliases: ["reference number", "ref no", "reference no"],
    shape: /^[A-Z0-9][A-Z0-9/-]{4,29}$/i,
    maxTokens: 3,
  },
  {
    key: "vehicleNumber",
    label: "Vehicle / Reg No",
    type: "id",
    priority: 80,
    aliases: [
      "vehicle no",
      "vehicle number",
      "vehicle reg",
      "reg no",
      "registration no",
      "vehicle particulars",
    ],
    shape: /^[A-Z0-9][A-Z0-9 -]{5,19}$/i,
    maxTokens: 5,
  },
  {
    key: "insuredName",
    label: "Name of Insured",
    type: "name",
    priority: 70,
    aliases: ["name of insured", "name of the insured", "insured name"],
    shape: /^[A-Za-z][A-Za-z0-9 .,'&()/-]{1,79}$/,
    maxTokens: 12,
  },
  {
    key: "mobileNumber",
    label: "Mobile / Contact No",
    type: "phone",
    priority: 85,
    aliases: [
      "insured contact no",
      "contact no",
      "mobile no",
      "mobile number",
      "mob no",
      "mob",
      "garage contact no",
      "phone no",
      "telephone no",
    ],
    shape: /^\+?\d[\d -]{6,14}$/,
    maxTokens: 3,
  },
  {
    key: "accidentDate",
    label: "Date of Accident",
    type: "date",
    priority: 75,
    aliases: [
      "date of accident",
      "accident date",
      "date of loss",
      "loss date",
      "date & time of accident",
    ],
    shape: /^[A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}$/,
    maxTokens: 2,
  },
  {
    key: "estimatedLoss",
    label: "Estimated Loss",
    type: "amount",
    priority: 75,
    aliases: [
      "estimated loss",
      "detailed estimate",
      "loss estimate",
      "estimated amount",
      "estimate amount",
    ],
    shape: /^(?:rs\.?\s*)?[0-9][0-9,]*(?:\s*\/-)?$/i,
    stripPrefix: /^(?:rs\.?|inr|₹)\s*/i,
    maxTokens: 3,
  },
  {
    key: "workshopAddress",
    label: "Workshop / Garage",
    type: "text",
    priority: 60,
    aliases: [
      "full workshop address",
      "workshop address",
      "garage name and address",
      "garage address",
      "vehicle stay at",
      "repairer name",
    ],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,/'&#-]{1,99}$/,
    maxTokens: 14,
  },
  {
    key: "placeOfLoss",
    label: "Place of Loss",
    type: "text",
    priority: 60,
    aliases: [
      "place of loss",
      "accident place",
      "loss place",
      "place of accident",
    ],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,/'&#-]{1,99}$/,
    maxTokens: 12,
  },
  {
    key: "driverName",
    label: "Driver Name",
    type: "name",
    priority: 70,
    aliases: ["driver name", "name of driver"],
    shape: /^[A-Za-z][A-Za-z0-9 .,'&()/-]{1,79}$/,
    maxTokens: 6,
  },
  {
    key: "driverLicense",
    label: "Driver Licence No",
    type: "id",
    priority: 70,
    aliases: [
      "driver license no",
      "driver licence no",
      "driver lic no",
      "licence no",
      "license no",
    ],
    shape: /^[A-Z0-9][A-Z0-9/-]{4,29}$/i,
    maxTokens: 3,
  },
  {
    key: "policyPeriod",
    label: "Policy Period",
    type: "text",
    priority: 50,
    aliases: ["pol. period", "pol period", "policy period", "insurance from"],
    shape: /^[0-9A-Za-z/ .-]{5,40}$/,
    stripPrefix: /^\/?-\s*/,
    maxTokens: 8,
  },
  {
    key: "natureOfLoss",
    label: "Nature of Loss",
    type: "text",
    priority: 50,
    aliases: ["nature of loss"],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,/'&#-]{1,79}$/,
    maxTokens: 8,
  },
  {
    key: "surveyorId",
    label: "Surveyor ID",
    type: "id",
    priority: 50,
    aliases: ["surveyor id", "surveyor id no", "surveyor code"],
    shape: /^[A-Z0-9][A-Z0-9/-]{3,19}$/i,
    maxTokens: 2,
  },
  {
    key: "policyIssuingOffice",
    label: "Policy Issuing Office",
    type: "id",
    priority: 50,
    aliases: ["policy issuing office", "issuing office"],
    shape: /^[A-Z0-9][A-Z0-9/-]{2,19}$/i,
    maxTokens: 2,
  },
  {
    key: "claimServicingOffice",
    label: "Claim Servicing Office",
    type: "text",
    priority: 50,
    aliases: ["claim servicing office", "servicing office"],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,/'&#()-]{1,59}$/,
    maxTokens: 6,
  },
  {
    key: "processingOfficer",
    label: "Processing Officer",
    type: "name",
    priority: 50,
    aliases: ["processing officer", "proc officer"],
    shape: /^[A-Za-z][A-Za-z0-9 .,'&()/-]{1,59}$/,
    maxTokens: 4,
  },

  {
    key: "dateOfIntimation",
    label: "Date of Intimation",
    type: "date",
    priority: 75,
    aliases: [
      "date of intimation",
      "intimation date",
      "date of intimation of claim",
      "claim intimation date",
    ],
    shape: /^[A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}$/,
    maxTokens: 2,
  },
  {
    key: "timeOfLoss",
    label: "Time of Loss",
    type: "text",
    priority: 60,
    aliases: ["time of loss", "loss time", "time of accident", "accident time"],
    shape: /^(?:[0-2]?\d:[0-5]\d(?:\s*[AP]M)?|[0-2]?\d\s*[AP]M)$/i,
    maxTokens: 2,
  },
  {
    key: "policyStartDate",
    label: "Policy Start Date",
    type: "date",
    priority: 70,
    aliases: [
      "policy start date",
      "policy from date",
      "policy inception date",
      "period of insurance from",
    ],
    shape: /^[A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}$/,
    maxTokens: 2,
  },
  {
    key: "policyEndDate",
    label: "Policy End Date",
    type: "date",
    priority: 70,
    aliases: [
      "policy end date",
      "policy expiry date",
      "policy expiration date",
      "policy to date",
      "period of insurance to",
    ],
    shape: /^[A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}[-/.][A-Za-z0-9]{1,4}$/,
    maxTokens: 2,
  },
  {
    key: "insuredAddress",
    label: "Insured Address",
    type: "text",
    priority: 55,
    aliases: [
      "insured address",
      "address of insured",
      "address of the insured",
    ],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,/'&#()-]{1,149}$/,
    maxTokens: 18,
  },
  {
    key: "insuredEmail",
    label: "Insured Email",
    type: "text",
    priority: 60,
    aliases: [
      "insured email",
      "insured email id",
      "email of insured",
      "email address of insured",
    ],
    shape: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    maxTokens: 1,
  },
  {
    key: "workshopName",
    label: "Workshop Name",
    type: "text",
    priority: 55,
    aliases: ["workshop name", "garage name", "repairer name"],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,'&()/-]{1,99}$/,
    maxTokens: 10,
  },

  {
    key: "gstNumber",
    label: "GST Number",
    type: "id",
    priority: 70,
    aliases: ["GST number", "GSTIN", "GST No", "GST registration number"],
    shape: /^[0-9A-Z]{15}$/i,
    maxTokens: 1,
  },
  {
    key: "aadhaarNumber",
    label: "Aadhaar Number",
    type: "id",
    priority: 70,
    aliases: ["Aadhaar number", "Aadhar number", "Aadhaar No", "UID number"],
    shape: /^(?:\d{12}|\d{4}[ -]\d{4}[ -]\d{4})$/,
    maxTokens: 3,
  },
  {
    key: "panNumber",
    label: "PAN Number",
    type: "id",
    priority: 70,
    aliases: ["PAN number", "PAN No", "PAN card number"],
    shape: /^[A-Z]{5}\d{4}[A-Z]$/i,
    maxTokens: 1,
  },
  {
    key: "bankName",
    label: "Bank Name",
    type: "name",
    priority: 60,
    aliases: ["bank name", "name of bank", "beneficiary bank"],
    shape: /^[A-Za-z][A-Za-z0-9 .&'()-]{1,79}$/,
    maxTokens: 8,
  },
  {
    key: "bankAccountNumber",
    label: "Bank Account Number",
    type: "id",
    priority: 70,
    aliases: [
      "bank account number",
      "bank account no",
      "account number",
      "account no",
      "A/C number",
      "A/C no",
    ],
    shape: /^[A-Z0-9-]{6,30}$/i,
    maxTokens: 1,
  },
  {
    key: "ifscCode",
    label: "IFSC Code",
    type: "id",
    priority: 75,
    aliases: ["IFSC code", "IFSC", "bank IFSC"],
    shape: /^[A-Z]{4}0[A-Z0-9]{6}$/i,
    maxTokens: 1,
  },
  {
    key: "provisionAmount",
    label: "Provision Amount",
    type: "amount",
    priority: 80,
    aliases: [
      "provision amount",
      "provisional amount",
      "provision for loss",
      "loss provision",
      "claim provision",
      "reserve amount",
    ],
    shape: /^(?:₹|Rs\.?|INR)?\s*\d[\d,]*(?:\.\d{1,2})?$/i,
    stripPrefix: /^(?:Rs\.?|INR|₹)\s*/i,
    maxTokens: 3,
  },
  {
    key: "emailSubject",
    label: "Email Subject",
    type: "text",
    priority: 90,
    aliases: ["subject"],
    shape: /^[A-Za-z0-9][A-Za-z0-9 .,;:'"&()/-–—#]{0,199}$/,
    maxTokens: 30,
  },
];

/** @type {Record<string, FieldSpec>} */
export const FIELDS_BY_KEY = Object.fromEntries(FIELDS.map((f) => [f.key, f]));

/**
 * Context keywords used when an identifier is found WITHOUT a label
 * (shape harvesting). Order matters: first match wins.
 * @type {Array<{key:string, keywords:string[], weight:number}>}
 */
export const ID_CONTEXT_KEYWORDS = [
  {
    key: "policyNumber",
    keywords: ["policy no", "policy number", "policy", "pol no", "पॉलिसी"],
    weight: 0.9,
  },
  {
    key: "claimNumber",
    keywords: ["claim no", "claim number", "odh", "दावा", "ओ डी एच", "claim"],
    weight: 0.9,
  },
];

/**
 * Generic shape of an "identifier" token: 8..30 chars, contains at least
 * one digit, may contain '/' or '-'. Used for harvesting unlabelled IDs.
 */
export const ID_TOKEN_SHAPE = /\b[A-Z0-9][A-Z0-9/-]{6,28}[A-Z0-9/-]\b/gi;
