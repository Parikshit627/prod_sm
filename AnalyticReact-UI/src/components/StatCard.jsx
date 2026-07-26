export default function StatCard({ title, count }) {
  return (
    <div className="p-4 bg-white rounded shadow text-center">
      <h2 className="text-gray-500">{title}</h2>
      <p className="text-2xl font-bold text-blue-700">{count}</p>
    </div>
  );
}
