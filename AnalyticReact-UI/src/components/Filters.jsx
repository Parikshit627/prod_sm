import React from 'react';

export default function Filters({ onFilterChange }) {
  // Local function to handle changes and pass them up
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange(name, value);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm px-6 py-5 grid grid-cols-4 gap-6 items-end">
      {/* Financial Year */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Financial Year</label>
        <select
          name="financialYear"
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="2025-2026">FY 2025-2026</option>
          <option value="2024-2025">FY 2024-2025</option>
          <option value="2023-2024">FY 2023-2024</option>
        </select>
      </div>

      {/* Insurer - Match values with your API's insurerAbbreviation */}

      {/* src/components/Filters.jsx */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Insurer</label>
        <select
          name="insurer"
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="All">All Insurers</option>
          <option value="BAJAJ">Bajaj Allianz</option>
          <option value="ICICI">ICICI Lombard</option>
          <option value="KOTAK">Kotak Mahindra</option>
          <option value="MAGMA">Magna Insurance</option>
          <option value="NATIONAL">National Insurance (NIC)</option>
          <option value="NEW INDIA">New India Assurance (NIA)</option>
          <option value="UNITED INDIA">United India (UIIC)</option>
          <option value="ORIENTAL">The Oriental Insurance</option>
          <option value="HDFC">HDFC ERGO</option>
        </select>
      </div>

      {/* Department */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">Department</label>
        <select
          name="department"
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="All">All Departments</option>
          <option value="MOTOR">Motor</option>
          <option value="CATTLE">Cattle</option>
        </select>
      </div>

      {/* From Date */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">From Date</label>
        <input
          name="fromDate"
          type="date"
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
        />
      </div>

      {/* To Date */}
      <div>
        <label className="block text-sm text-gray-600 mb-1">To Date</label>
        <input
          name="toDate"
          type="date"
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
        />
      </div>

    </div>
  );
}