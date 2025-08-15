"use client";

export function ToggleSwitch({ checked, onChange }) {
  return (
    <div className="flex items-center gap-4">
      <label className="relative inline-block w-16 h-8 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="opacity-0 w-0 h-0"
        />
        <span
          className={`absolute cursor-pointer top-0 left-0 right-0 bottom-0 rounded-full transition-all duration-300 ${
            checked ? "bg-blue-500" : "bg-gray-600"
          }`}
        >
          <span
            className={`absolute h-6 w-6 rounded-full bg-white transition-all duration-300 top-1 ${
              checked ? "left-9" : "left-1"
            }`}
          />
          <span
            className={`absolute text-xs font-bold top-1/2 transform -translate-y-1/2 transition-opacity duration-200 select-none ${
              checked ? "left-2 text-white opacity-100" : "right-2 text-white opacity-100"
            }`}
          >
            {checked ? "ON" : "OFF"}
          </span>
        </span>
      </label>
    </div>
  );
}
