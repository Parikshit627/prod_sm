export default function Tabs({ activeTab, setActiveTab }) {
  const tabs = [
    "Overview",
    "IRDA Form-12",
    "Staff-wise Detail",
    "Survey-wise Detail",
    "CA & Audits",
    "MIS Reports",
  ];

  return (
    <div className="border-b bg-white px-8">
      <div className="flex gap-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)} 
            className={`py-3 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}