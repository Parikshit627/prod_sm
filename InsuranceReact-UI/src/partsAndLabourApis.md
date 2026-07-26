# Parts and Labour Tab - API Documentation

BASE URL for all the apis is - https://motosurvey.in:4001

## 1. Get Amount GST Calculation

**API Constant:** `GET_AMOUNT_GST_CALCULATION`

**Purpose:** Calculates withTax, depreciation, and assessed amounts for parts based on allowed amount, GST rate, and depreciation percentage.

**Endpoint:** `GET /calc/getDepreciation`

**When Called:** Automatically triggered when user changes:
- `allowed` amount
- `gst` percentage
- `depreciation` percentage

### Request

**Method:** `GET`

**Query Parameters:**
```
?amount={allowed}&gst={gst}&depreciationPercent={depreciation}
```

**Parameter Details:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| amount | number | Yes | Allowed amount for the part | 5000 |
| gst | number | Yes | GST percentage (without % symbol) | 18 |
| depreciationPercent | number | Yes | Depreciation percentage (without % symbol) | 50 |

**Example Request:**
```
GET /calc/getDepreciation?amount=5000&gst=18&depreciationPercent=50
```

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "totalAmount": 5900.00,
    "depreciationAmount": 2950.00,
    "assessedAmount": 2950.00
  }
}
```

**Response Fields:**
| Field | Type | Description | Calculation |
|-------|------|-------------|-------------|
| totalAmount | number | Total amount with GST (With Tax) | amount + (amount × gst%) |
| depreciationAmount | number | Depreciation amount | totalAmount × depreciation% |
| assessedAmount | number | Final assessed amount | totalAmount - depreciationAmount |

**Example Calculation:**
- Allowed: 5000
- GST: 18%
- Depreciation: 50%

```
With Tax = 5000 + (5000 × 0.18) = 5900
Depreciated = 5900 × 0.50 = 2950
Assessed = 5900 - 2950 = 2950
```

**Error Response:**

**Status Code:** `400 Bad Request` or `500 Internal Server Error`

```json
{
  "httpStatus": "ERROR",
  "message": "Invalid parameters or calculation error"
}
```

---

## 2. Get Labour Calculation (Variant 1: Labour)

**API Constant:** `GET_LABOUR_CALCULATION`

**Purpose:** Calculates labour GST and remarks for replace/repair labour based on amounts and labour GST percentage.

**Endpoint:** `GET /calc/getLabourCalculation`

**When Called:** Automatically triggered when user changes:
- `replace` amount
- `repair` amount
- `labGst` percentage

### Request

**Method:** `GET`

**Query Parameters:**
```
?replaceAmount={replace}&repairAmount={repair}&labourPercent={labGst}
```

**Parameter Details:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| replaceAmount | number | No* | Replace labour amount | 3000 |
| repairAmount | number | No* | Repair labour amount | 0 |
| labourPercent | number | Yes | Labour GST percentage | 18 |

*Note: At least one of `replaceAmount` or `repairAmount` must be provided

**Example Request:**
```
GET /calc/getLabourCalculation?replaceAmount=3000&repairAmount=0&labourPercent=18
```

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "replaceGst": 540.00,
    "remarks": "Allowed"
  }
}
```

**Response Fields:**
| Field | Type | Description | Calculation |
|-------|------|-------------|-------------|
| replaceGst | number | GST amount for replace labour | replaceAmount × (labourPercent / 100) |
| remarks | string | Remark status | "Allowed" if amounts > 0, else "Not Allowed" |

**Example Calculation:**
- Replace Amount: 3000
- Labour GST: 18%

```
Replace GST = 3000 × 0.18 = 540
```

**Error Response:**

**Status Code:** `400 Bad Request`

```json
{
  "httpStatus": "ERROR",
  "message": "At least one amount (replace or repair) must be provided"
}
```

---

## 3. Get Labour Calculation (Variant 2: Paint)

**API Constant:** `GET_LABOUR_CALCULATION` (same endpoint, different parameters)

**Purpose:** Calculates allowed paint amount based on paint estimate and less percentage.

**Endpoint:** `GET /calc/getLabourCalculation`

**When Called:** Automatically triggered when user changes:
- `paintEstimate` amount
- `less` percentage

### Request

**Method:** `GET`

**Query Parameters:**
```
?paintEstmate={paintEstimate}&lessPaintPercent={less}
```

**Parameter Details:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| paintEstmate | number | Yes | Paint estimate amount | 1500 |
| lessPaintPercent | number | Yes | Less percentage to deduct | 20 |

**Example Request:**
```
GET /calc/getLabourCalculation?paintEstmate=1500&lessPaintPercent=20
```

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "allowedPaintAmount": 1200.00
  }
}
```

**Response Fields:**
| Field | Type | Description | Calculation |
|-------|------|-------------|-------------|
| allowedPaintAmount | number | Final allowed paint amount after deduction | paintEstimate - (paintEstimate × less%) |

**Example Calculation:**
- Paint Estimate: 1500
- Less: 20%

```
Allowed = 1500 - (1500 × 0.20) = 1500 - 300 = 1200
```

**Error Response:**

**Status Code:** `400 Bad Request`

```json
{
  "httpStatus": "ERROR",
  "message": "Both paintEstimate and lessPaintPercent are required"
}
```

---

## 4. Get AI Processed Details

**API Constant:** `GET_AI_PROCESSED_DETAILS`

**Purpose:** Fetches AI-processed parts and labour data to auto-populate the forms.

**Endpoint:** `GET /aiData/getComponentDetails`

**When Called:** User clicks "Sync AI Data..." button

### Request

**Method:** `GET`

**Query Parameters:**
```
?insuranceGenId={insurenceGenId}
```

**Parameter Details:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| insuranceGenId | string | Yes | Insurance generation ID | INS_123456 |

**Example Request:**
```
GET /aiData/getComponentDetails?insuranceGenId=INS_123456
```

### Response

**Success Response:**

**Status Code:** `200 OK`

**Response Body:**
```json
{
  "httpStatus": "OK",
  "data": {
    "parts": [
      {
        "orderSr": "",
        "sr": "",
        "hsnCode": "8708",
        "assemblyName": "Front Bumper",
        "partType": "Fiber",
        "depreciation": "50",
        "estimated": 8000,
        "remarks": "Not Allowed",
        "allowed": 7500,
        "gst": "18%",
        "billSr": "001",
        "withTaxwithTax": 8850,
        "depreciated": 4425,
        "assessed": 4425
      },
      {
        "orderSr": "",
        "sr": "",
        "hsnCode": "8708",
        "assemblyName": "Headlight Assembly",
        "partType": "Glass",
        "depreciation": "0",
        "estimated": 12000,
        "remarks": "Allowed",
        "allowed": 12000,
        "gst": "28%",
        "billSr": "002",
        "withTaxwithTax": 15360,
        "depreciated": 0,
        "assessed": 15360
      }
    ],
    "labour": [
      {
        "orderSr": "",
        "sr": "",
        "labourhsnCode": "9987",
        "labourPartsName": "Front Panel Straightening",
        "remark": "Allowed",
        "loaborEstimated": 3000,
        "replace": 2500,
        "repair": 0,
        "paintEstimate": 1500,
        "allowed": 1200,
        "less": 20,
        "comment": "AI Detected",
        "labGst": 18
      },
      {
        "orderSr": "",
        "sr": "",
        "labourhsnCode": "9987",
        "labourPartsName": "Door Repair",
        "remark": "Allowed",
        "loaborEstimated": 2000,
        "replace": 0,
        "repair": 1800,
        "paintEstimate": 1000,
        "allowed": 800,
        "less": 20,
        "comment": "AI Detected",
        "labGst": 18
      }
    ]
  }
}
```

**Response Structure:**

**Parts Array Fields:**
| Field | Type | Description |
|-------|------|-------------|
| hsnCode | string | HSN code for the part |
| assemblyName | string | Name of the part/assembly |
| partType | string | Type: Metal/Fiber/Rubber/Glass/Plastic/Others |
| depreciation | string | Depreciation percentage |
| estimated | number | Estimated amount |
| remarks | string | "Allowed" or "Not Allowed" |
| allowed | number | Allowed amount |
| gst | string | GST rate with % symbol |
| billSr | string | Bill serial number |
| withTaxwithTax | number | Total with tax (calculated) |
| depreciated | number | Depreciation amount (calculated) |
| assessed | number | Final assessed amount (calculated) |

**Labour Array Fields:**
| Field | Type | Description |
|-------|------|-------------|
| labourhsnCode | string | HSN code for labour |
| labourPartsName | string | Labour description |
| remark | string | AI-generated remark |
| loaborEstimated | number | Estimated labour cost |
| replace | number | Replace labour amount |
| repair | number | Repair labour amount |
| paintEstimate | number | Paint estimate amount |
| allowed | number | Allowed paint amount |
| less | number | Less percentage |
| comment | string | Additional comments |
| labGst | number | Labour GST percentage |

**Error Response:**

**Status Code:** `404 Not Found`

```json
{
  "httpStatus": "ERROR",
  "message": "No AI processed data found for the given insuranceGenId"
}
```

**Status Code:** `500 Internal Server Error`

```json
{
  "httpStatus": "ERROR",
  "message": "AI service unavailable"
}
```

---

## API Integration Notes

### Debouncing
All calculation APIs are called with a 300ms debounce to prevent excessive API calls during rapid user input.

### Error Handling
- Network errors set calculated fields to 0
- Invalid responses log warnings to console
- User is alerted for critical failures (AI sync)

### Calculation Flow

**Parts List:**
1. User enters `allowed`, `gst`, or `depreciation`
2. Debounced API call to `/calc/getDepreciation`
3. Response updates: `withTaxwithTax`, `depreciated`, `assessed`
4. Totals recalculate automatically

**Labour List:**
1. User enters `replace` or `repair` → API call updates `remarks`
2. User enters `paintEstimate` and `less` → API call updates `allowed`
3. All changes trigger GST calculations locally
4. Totals recalculate automatically

### Performance Considerations
- API calls are made individually per row
- Consider batching for production if dealing with 50+ rows
- Local calculations (totals, summaries) use React state to avoid unnecessary re-renders

---

## Testing Examples

### Test Case 1: Part Calculation
**Input:**
- Allowed: 10000
- GST: 28%
- Depreciation: 50%

**Expected Response:**
```json
{
  "totalAmount": 12800,
  "depreciationAmount": 6400,
  "assessedAmount": 6400
}
```

### Test Case 2: Labour Calculation
**Input:**
- Replace: 5000
- Repair: 0
- Labour %: 18

**Expected Response:**
```json
{
  "replaceGst": 900,
  "remarks": "Allowed"
}
```

### Test Case 3: Paint Calculation
**Input:**
- Paint Estimate: 2000
- Less %: 25

**Expected Response:**
```json
{
  "allowedPaintAmount": 1500
}
```

---

## Rate Limits
*(To be confirmed with backend team)*
- Suggested: 100 requests per minute per user
- Bulk operations may require special handling
`
