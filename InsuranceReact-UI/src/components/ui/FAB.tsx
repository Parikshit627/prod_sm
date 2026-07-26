import React from 'react';
import { Plus } from 'lucide-react';

export function FAB() {
  const handleClick = () => {
    // Dispatch custom event to add new row
    const event = new CustomEvent('addNewRow');
    window.dispatchEvent(event);
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center shadow-lg border-none cursor-pointer z-50 transition-colors"
      title="Add New Row"
    >
      <Plus className="w-5 h-5" />
    </button>
  );
}