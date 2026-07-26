import React from "react";

export default function SurveyTable({ surveys }) {
  const handleRedirect = (item) => {
    let url = "";
    
    // 1. Logic for CATTLE Department
    // Path format: /misc/REF_NO?cattleIntimationGenId=ID
    if (item.department === "CATTLE") {
      const baseUrl = "https://motosurvey.in/misc";
      // Encode the Reference Number for the URL path (handling slashes like SM0012/ATLS/...)
      const encodedRef = encodeURIComponent(item.referenceNo);
      url = `${baseUrl}/${encodedRef}?cattleIntimationGenId=${item.insuranceClaimId}`;
    } 
    // 2. Logic for MOTOR Department (Default)
    // Query format: /insuretech/Survey_Wizard?refNo=REF_NO
    else {
      const baseUrl = "https://motosurvey.in/insuretech/Survey_Wizard";
      url = `${baseUrl}?refNo=${encodeURIComponent(item.referenceNo)}`;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (!surveys || surveys.length === 0) {
    return <div className="p-16 text-center text-slate-400 font-medium italic">No matching records found for this selection.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ref No</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Insured Name</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset/Vehicle</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Dept</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-50">
          {surveys.map((item) => (
            <tr key={item.insuranceClaimId} className="hover:bg-blue-50/30 transition-colors group">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-700">
                {item.createdDate ? new Date(item.createdDate).toLocaleDateString("en-GB") : "-"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-black">
                <button
                  onClick={() => handleRedirect(item)} // Pass the whole item instead of just refNo
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                >
                  {item.referenceNo}
                </button>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">{item.insuredName || "N/A"}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">{item.asset || "-"}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 text-slate-500 uppercase">
                  {item.department}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-tighter ${
                  item.status === 'Closed' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  {item.status || "Pending"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}