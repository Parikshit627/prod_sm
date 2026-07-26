import axios from "axios";

// const BASE_URL = "https://motosurvey.in:4001";

const BASE_URL = 'https://surveymaster.in:4001';

export const fetchModuleRequests = (customPayload = {}) => {
  const payload = {
    companyGenId: "admin@allied.co.in",
    branchIdList: customPayload.branchIdList || [7, 16], 
    surveyorRegIdList: customPayload.surveyorRegIdList || [77, 98],
    officerRegIdList: customPayload.officerRegIdList || [78, 146],
    createdByList: customPayload.createdByList || ["admin@allied.co.in", "backoffice@allied.co.in"],
    fromDate: customPayload.fromDate || "2025-02-23T12:53:17.550Z",
    endDate: customPayload.endDate || "2026-02-23T12:53:17.550Z",
    pageNo: customPayload.pageNo || 0,
    pageSize: customPayload.pageSize || 2000,
    fetchAllRequest: customPayload.fetchAllRequest || false,
    ...customPayload
  };

  return axios.post(`${BASE_URL}/registration/getAllModuleRequests`, payload, {
    headers: {
      "Content-Type": "application/json"
    }
  });
};