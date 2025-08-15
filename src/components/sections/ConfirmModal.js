export default function ConfirmModal({ title, message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white text-black p-6 rounded-xl shadow-xl w-full max-w-sm">
        <h2 className="text-lg font-semibold mb-3">{title}</h2>
        <p className="text-sm mb-5">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-1 rounded-md bg-gray-300 hover:bg-gray-400 text-sm"
          >
            No, Go Back
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm"
          >
            Yes, Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
