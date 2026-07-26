# Assessment Conclusion Tab - API Documentation

BASE URL for all the apis is - https://motosurvey.in:4001

## 1. Calculation Labour Total Assessment Pro

**API Constant:** `CALCULATION_LABOUR_TOTAL`

**Purpose:** Fetches calculated labour assessment totals including paint material splits, accidental labour, and paint labour with GST breakdowns.

**Endpoint:** `POST /calc/Find/CalculationLabourTotalAssessmentPro`

**When Called:** On component mount to populate labour assessment data

### Request

**Method:** `POST`

**Request Body:**
```json
{
  "companyGenId": "CG_123456",
  "insurenceGenId": "IG_789012"
}
```

**Request Fields:**
| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| companyGenId | string | Yes | Company generation ID | CG_123456 |
| insurenceGenId | string | Yes | Insurance generation ID | IG_789012 |

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "totalPaint25Part": 5000.00,
    "totalGstPaint25Part": 900.00,
    "totalEstimated": 12000.00,
    "totalEstimateGst": 2160.00,
    "totalAllowedLabourT": 11000.00,
    "totalLabourGstT": 1980.00,
    "totalPaint75Labour": 15000.00,
    "totalGstPaint75Labour": 2700.00,
    "totalPaintEstimate": 20000.00,
    "totalPaintEstimateGst": 3600.00
  }
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| totalPaint25Part | number | Paint material 25% portion (without GST) |
| totalGstPaint25Part | number | GST on paint material 25% |
| totalEstimated | number | Total accidental labour estimate |
| totalEstimateGst | number | GST on accidental labour |
| totalAllowedLabourT | number | Total allowed labour amount |
| totalLabourGstT | number | Total labour GST |
| totalPaint75Labour | number | Paint labour 75% portion |
| totalGstPaint75Labour | number | GST on paint labour 75% |
| totalPaintEstimate | number | Total paint estimate |
| totalPaintEstimateGst | number | GST on total paint estimate |

---

## 2. Find Calculation Total Assessment Pro

**API Constant:** `FIND_CALCULATION_TOTAL`

**Purpose:** Fetches total parts assessment calculations including gross allowed, depreciation, actual allowed, GST, and assessed amounts.

**Endpoint:** `POST /calc/Find/FindCalculationTotalAssessmentPro`

**When Called:** On component mount to populate total assessment data

### Request

**Method:** `POST`

**Request Body:**
```json
{
  "companyGenId": "CG_123456",
  "insurenceGenId": "IG_789012"
}
```

**Request Fields:**
| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| companyGenId | string | Yes | Company generation ID | CG_123456 |
| insurenceGenId | string | Yes | Insurance generation ID | IG_789012 |

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "totalEstimated": 50000.00,
    "totalGst": 9000.00,
    "totalExTax": 8100.00,
    "totalAllowed": 48000.00,
    "totalExDep": 24000.00,
    "totalExAllowed": 24000.00,
    "totalAssessed": 32100.00,
    "totalTaxPaid": 10000.00,
    "totalMetalParts": 25000.00,
    "totalMetalGst": 4500.00,
    "policyType": "Normal"
  }
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| totalEstimated | number | Total estimated parts cost |
| totalGst | number | Total GST on parts |
| totalExTax | number | Total excluding tax |
| totalAllowed | number | Total gross allowed amount |
| totalExDep | number | Total depreciation |
| totalExAllowed | number | Total actual allowed (after depreciation) |
| totalAssessed | number | Final assessed amount |
| totalTaxPaid | number | Tax paid amount (for IMT-21) |
| totalMetalParts | number | Total metal parts value |
| totalMetalGst | number | GST on metal parts |
| policyType | string | "Normal" or "NonNormal" - affects depreciation |

---

## 3. Assessment Conclusion View

**API Constant:** `CONCLUSION_VIEW`

**Purpose:** Fetches saved assessment conclusion data including text fields, rates, charges, and excess amounts.

**Endpoint:** `POST /surveyWizad/view/conclusionAssessment`

**When Called:** On component mount to populate form with existing data

### Request

**Method:** `POST`

**Request Body:**
```json
{
  "companyGenId": "CG_123456",
  "insurenceGenId": "IG_789012"
}
```

**Request Fields:**
| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| companyGenId | string | Yes | Company generation ID | CG_123456 |
| insurenceGenId | string | Yes | Insurance generation ID | IG_789012 |

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "observation": "<p>Vehicle sustained front-end damage due to collision.</p>",
    "surveyInspectionDetails": "<p>Inspection conducted on-site. Vehicle documented with photographs.</p>",
    "notes": "<p>All damaged parts identified and assessed.</p>",
    "concludingRemark": "<p>Total loss assessed as per policy terms.</p>",
    "towingCharges": 1500.00,
    "towingChargesFinal": 1500.00,
    "salvageCharges": 2500.00,
    "averageClause": 500.00,
    "compulsoryExcess": 1000.00,
    "voluntaryImposedExcess": 500.00,
    "metalPartPercent": 10.00,
    "assessmentpercent": 5.00,
    "cashlessStatus": "Yes",
    "accidentalLabourDepreciation": 0.00,
    "paintLabour75Depreciation": 0.00,
    "accidentalLabourActualAllowed": 11000.00,
    "paintLabour75ActualAllowed": 15000.00
  }
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| observation | string | HTML formatted observation text |
| surveyInspectionDetails | string | HTML formatted survey details |
| notes | string | HTML formatted notes |
| concludingRemark | string | HTML formatted concluding remark |
| towingCharges | number | Towing charges (estimate) |
| towingChargesFinal | number | Final towing charges (assessment) |
| salvageCharges | number | Salvage charges amount |
| averageClause | number | Average clause deduction |
| compulsoryExcess | number | Compulsory excess amount |
| voluntaryImposedExcess | number | Voluntary/imposed excess |
| metalPartPercent | number | Metal parts rate percentage |
| assessmentpercent | number | Assessment rate percentage |
| cashlessStatus | string | "Yes" or "No" |
| accidentalLabourDepreciation | number | Depreciation on accidental labour |
| paintLabour75Depreciation | number | Depreciation on paint labour |
| accidentalLabourActualAllowed | number | Actual allowed accidental labour |
| paintLabour75ActualAllowed | number | Actual allowed paint labour |

---

## 4. Assessment Conclusion Save

**API Constant:** `CONCLUSION_SAVE`

**Purpose:** Saves complete assessment conclusion data including all calculations, text fields, and final net loss assessed.

**Endpoint:** `POST /surveyWizad/save/conclusionAssessmentPro`

**When Called:** User clicks Submit button

### Request

**Method:** `POST`

**Request Body:**
```json
{
  "totalEstParts": 59000.00,
  "paintMaterial25": 5900.00,
  "accidentalLabour": 14160.00,
  "paintLabour75": 17700.00,
  "totalEstimate": 96760.00,
  "towingCharges": 1500.00,
  "grandTotal": 98260.00,
  "totalEstPartsGrossAllowed": 48000.00,
  "totalEstPartsDepreciation": 24000.00,
  "totalEstPartsActualAllowed": 24000.00,
  "totalEstPartsGST": 8100.00,
  "totalEstPartsAssessed": 32100.00,
  "paintMaterial25GrossAllowed": 5000.00,
  "paintMaterial25Depreciation": 2500.00,
  "paintMaterial25ActualAllowed": 2500.00,
  "paintMaterial25GST": 450.00,
  "paintMaterial25Assessed": 5450.00,
  "accidentalLabourGrossAllowed": 11000.00,
  "accidentalLabourDepreciation": 0.00,
  "accidentalLabourActualAllowed": 11000.00,
  "accidentalLabourGST": 1980.00,
  "accidentalLabourAssessed": 12980.00,
  "paintLabour75GrossAllowed": 15000.00,
  "paintLabour75Depreciation": 0.00,
  "paintLabour75ActualAllowed": 15000.00,
  "paintLabour75GST": 2700.00,
  "paintLabour75Assessed": 17700.00,
  "grossLossAssesedGrossAllowed": 79000.00,
  "grossLossAssesedDepreciation": 26500.00,
  "grossLossAssesedActualAllowed": 52500.00,
  "grossLossAssesedAppliedGST": 13230.00,
  "grossLossAssesedAssessed": 68230.00,
  "towingChargesFinal": 1500.00,
  "imt23Deduction": 11800.00,
  "salvageCharges": 2950.00,
  "subTotal": 50160.00,
  "averageClause": 2508.00,
  "compulsoryExcess": 1000.00,
  "voluntaryImposedExcess": 500.00,
  "netLossAssessed": 46152.00,
  "cashlessStatus": "Yes",
  "metalPartPercent": 10.00,
  "assessmentpercent": 5.00,
  "halfIMT21I": 10000.00,
  "halfIMT21II": 23600.00,
  "observation": "<p>Vehicle sustained front-end damage due to collision.</p>",
  "surveyInspectionDetails": "<p>Inspection conducted on-site. Vehicle documented with photographs.</p>",
  "notes": "<p>All damaged parts identified and assessed.</p>",
  "concludingRemark": "<p>Total loss assessed as per policy terms.</p>",
  "companyGenId": "CG_123456",
  "insurenceGenId": "IG_789012"
}
```

**Request Fields:**

**Estimate Details:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| totalEstParts | number | Yes | Total estimated parts (incl. GST) |
| paintMaterial25 | number | Yes | Paint material 25% |
| accidentalLabour | number | Yes | Accidental labour (incl. GST) |
| paintLabour75 | number | Yes | Paint labour 75% |
| totalEstimate | number | Yes | Sum of above estimate details |
| towingCharges | number | Yes | Towing charges (estimate section) |
| grandTotal | number | Yes | Total estimate + towing |

**Total Parts Assessment:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| totalEstPartsGrossAllowed | number | Yes | Gross allowed parts |
| totalEstPartsDepreciation | number | Yes | Depreciation on parts |
| totalEstPartsActualAllowed | number | Yes | Actual allowed (after dep) |
| totalEstPartsGST | number | Yes | GST on parts |
| totalEstPartsAssessed | number | Yes | Final assessed parts amount |

**Paint Material 25%:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| paintMaterial25GrossAllowed | number | Yes | Gross paint material |
| paintMaterial25Depreciation | number | Yes | 50% depreciation if Normal policy |
| paintMaterial25ActualAllowed | number | Yes | After depreciation |
| paintMaterial25GST | number | Yes | GST (half if Normal policy) |
| paintMaterial25Assessed | number | Yes | Final assessed amount |

**Accidental Labour:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| accidentalLabourGrossAllowed | number | Yes | Gross accidental labour |
| accidentalLabourDepreciation | number | Yes | Usually 0 |
| accidentalLabourActualAllowed | number | Yes | = Gross Allowed |
| accidentalLabourGST | number | Yes | GST on labour |
| accidentalLabourAssessed | number | Yes | Actual + GST |

**Paint Labour 75%:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| paintLabour75GrossAllowed | number | Yes | Gross paint labour |
| paintLabour75Depreciation | number | Yes | Usually 0 |
| paintLabour75ActualAllowed | number | Yes | = Gross Allowed |
| paintLabour75GST | number | Yes | GST on labour |
| paintLabour75Assessed | number | Yes | Actual + GST |

**Gross Loss Assessed:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| grossLossAssesedGrossAllowed | number | Yes | Sum of all gross allowed |
| grossLossAssesedDepreciation | number | Yes | Sum of all depreciation |
| grossLossAssesedActualAllowed | number | Yes | Sum of all actual allowed |
| grossLossAssesedAppliedGST | number | Yes | Sum of all GST |
| grossLossAssesedAssessed | number | Yes | Sum of all assessed |

**Deductions & Final:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| towingChargesFinal | number | Yes | Final towing charges |
| imt23Deduction | number | Yes | IMT-23: (taxPaid + paint total) / 2 |
| salvageCharges | number | Yes | Salvage = metal × rate% |
| subTotal | number | Yes | Assessed + towing - IMT23 - salvage |
| averageClause | number | Yes | Average = subTotal × rate% |
| compulsoryExcess | number | Yes | Compulsory excess amount |
| voluntaryImposedExcess | number | Yes | Voluntary/imposed excess |
| netLossAssessed | number | Yes | SubTotal - all deductions |

**Additional Data:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| cashlessStatus | string | Yes | "Yes" or "No" |
| metalPartPercent | number | Yes | Metal parts rate % |
| assessmentpercent | number | Yes | Assessment rate % |
| halfIMT21I | number | Yes | Tax paid parts (IMT-21 I) |
| halfIMT21II | number | Yes | Paint total (IMT-21 II) |
| observation | string | No | HTML formatted text |
| surveyInspectionDetails | string | No | HTML formatted text |
| notes | string | No | HTML formatted text |
| concludingRemark | string | No | HTML formatted text |
| companyGenId | string | Yes | Company generation ID |
| insurenceGenId | string | Yes | Insurance generation ID |

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "status": "success",
  "statusCode": 200,
  "message": "Assessment conclusion saved successfully"
}
```

**Error Response:**

**Status Code:** `400 Bad Request` or `500 Internal Server Error`

```json
{
  "httpStatus": "ERROR",
  "status": "error",
  "statusCode": 400,
  "message": "Failed to save assessment conclusion"
}
```

