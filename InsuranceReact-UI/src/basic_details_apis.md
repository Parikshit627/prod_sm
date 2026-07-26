# Basic Details APIs

This document details the APIs used in the `BasicDetailsComponent`.

## 1. Duplicate Check (DOL & Vehicle No)

**API Constant Name:** `Duplicate_Check_DOL_VehicleNo`
**Endpoint URL:** `${api}/defineDataIntimation/checkDuplicateDOLAndVehicleNo?`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `vehicleNo` | `string` | The vehicle number. |
| `dol` | `string` | Date of loss (YYYY-MM-DD). |

### Response Structure

```json
{
  "httpStatus": "OK" | "CONFLICT",
  "message": "string"
}
```

---

## 2. Insurer Abbreviation Search

**API Constant Name:** `Basic_Abbreviation`
**Endpoint URL:** `${api}/defineDataIntimation/getInsurerAllDetails?abbreviation=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `abbreviation` | `string` | The insurer abbreviation to search for. |

### Response Structure

```json
{
  "httpStatus": "OK",
  "data": [
    {
      "abbreviation": "string",
      "insurer": "string",
      "address": "string",
      "city": "string",
      "state": "string",
      "pincode": "string"
    }
  ]
}
```

---

## 3. Office Code Search

**API Constant Name:** `Basic_Office_Code`
**Endpoint URL:** `${api}/defineDataIntimation/getAllClaimProcessingOffice?officeCode=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `officeCode` | `string` | The office code or name to search for. |

### Response Structure

```json
{
  "httpStatus": "OK",
  "data": [
    {
      "office_code": "string",
      "office_name": "string",
      "address": "string"
    }
  ]
}
```

---

## 4. Underwriting Office Code Search

**API Constant Name:** `Basic_Underwritting_Office_Code`
**Endpoint URL:** `${api}/defineDataIntimation/getAllUnderWritingOffice?officeCode=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `officeCode` | `string` | The underwriting office code or name to search for. |

### Response Structure

```json
{
  "httpStatus": "OK",
  "data": [
    {
      "office_code": "string",
      "office_name": "string",
      "address": "string"
    }
  ]
}
```

---

## 5. Workshop Search

**API Constant Name:** `Workshop_Details`
**Endpoint URL:** `${api}/defineDataIntimation/getAllWorkshopDetails?workShopName=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `workShopName` | `string` | The workshop name to search for. |

### Response Structure

```json
{
  "httpStatus": "OK",
  "data": [
    {
      "workshop_name": "string",
      "address": "string",
      "city": "string",
      "state": "string",
      "pincode": "string",
      "phnNo": "string",
      "email": "string"
    }
  ]
}
```

---

## 6. Save Basic Details

**API Constant Name:** `Basic_save_Details`
**Endpoint URL:** `${api}/userSurveyor/saveBasicDetails`
**HTTP Method:** `POST`

### Request Payload

```json
{
  "surveyType": "string",
  "selfSurvey": boolean,
  "dateOfIntimation": "string",
  "dateOfloss": "string",
  "timeOfloss": "string",
  "addharNo": "string",
  "gstNo": "string",
  "bankName": "string",
  "accountNo": "string",
  "ifscCode": "string",
  "panNo": "string",
  "department": "string",
  "insurerAbbreviation": "string",
  "insurerName": "string",
  "deputingOfficeCode": "string",
  "deputingOfficeName": "string",
  "deputingOfficeAddress": "string",
  "underwritingOfficeCode": "string",
  "underwritingOfficeName": "string",
  "underwritingOfficeAddress": "string",
  "asset": "string",
  "address": "string",
  "claimNo": "string",
  "policyNo": "string",
  "policyStartDate": "string",
  "policyEndDate": "string",
  "insuredName": "string",
  "insuredAddress": "string",
  "insuredMobile": "string",
  "insuredEmail": "string",
  "surveyLocationName": "string",
  "surveyLocationAddress": "string",
  "surveyLocationMobile": "string",
  "surveyLocationEmail": "string",
  "branch": "string",
  "branchId": "string",
  "surveyor": "string",
  "surveyorRegId": "string",
  "surveyorEmail": "string",
  "assistantEmail": "string",
  "officer": "string",
  "officerRegId": "string",
  "estimateAmount": "string",
  "provisionAmount": "string",
  "createdBy": "string",
  "companyGenId": "string"
}
```

### Response Structure

```json
{
  "httpStatus": "OK",
  "message": "string"
}
```

---

## 7. Get Branch Details

**API Constant Name:** `Get_Branch_Details`
**Endpoint URL:** `${api}/defineDataIntimation/getBranchMasterDetails?companyGenId=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `companyGenId` | `string` | Company registration general ID. |
| `branchName` | `string` | Branch name filter (optional). |

### Response Structure

```json
{
  "httpStatus": "OK" | "NO_CONTENT",
  "data": [
    {
      "branchGenId": "string",
      "branchName": "string"
    }
  ]
}
```

---

## 8. Get Add User List

**API Constant Name:** `Get_Add_User_List`
**Endpoint URL:** `${api}/registration/getUserByBranch?branchId=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `branchId` | `string` | Branch ID. |
| `companyGenId` | `string` | Company registration general ID. |
| `professionalType` | `string` | Type of professional (e.g., 'Surveyor', 'back-office'). |

### Response Structure

```json
{
  "httpStatus": "OK" | "NO_CONTENT",
  "data": [
    {
      "regId": "string",
      "fullName": "string",
      "professionalType": "string",
      "emailId": "string"
    }
  ]
}
```

---

## 9. Check Duplicate Basic Details (Claim No)

**API Constant Name:** `checkDuplicateBasicDetails`
**Endpoint URL:** `${api}/userSurveyor/checkDuplicateBasicDetailsByClaimNo?claimNo=`
**HTTP Method:** `GET`

### Request Parameters (Query String)

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `claimNo` | `string` | The claim number to check for duplication. |

### Response Structure

```json
{
  "httpStatus": "OK" | "CONFLICT",
  "message": "string"
}
```
