"use client";

export function SettingsActions({ onSave, onCancel }) {
  return (
    <div className="flex gap-6 justify-end">
      <button
        onClick={onCancel}
        className="px-10 py-4 bg-transparent border border-gray-600 text-gray-300 rounded-md hover:text-white hover:border-blue-400 transition-all duration-300"
      >
        Cancel
      </button>
      <button
        onClick={onSave}
        className="px-10 py-4 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
      >
        Save Changes
      </button>
    </div>
  );
}
