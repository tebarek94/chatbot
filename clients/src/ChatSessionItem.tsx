import { ChatSession } from '../types';

interface ChatSessionItemProps {
  session: ChatSession;
  isEditing: boolean;
  editTitle: string;
  showDeleteConfirm: boolean;
  onEditTitleChange: (title: string) => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onToggleDeleteConfirm: () => void;
  onDelete: () => void;
}

export default function ChatSessionItem({
  session,
  isEditing,
  editTitle,
  showDeleteConfirm,
  onEditTitleChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onToggleDeleteConfirm,
  onDelete,
}: ChatSessionItemProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div 
      className={`px-3 py-2 mx-2 rounded-lg cursor-pointer ${
        isActive ? 'bg-blue-50' : 'hover:bg-gray-100'
      }`}
    >
      <div className="flex items-center justify-between">
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => onEditTitleChange(e.target.value)}
            onBlur={onSaveEdit}
            onKeyDown={(e) => e.key === 'Enter' && onSaveEdit()}
            autoFocus
            className="flex-1 bg-transparent outline-none text-sm"
          />
        ) : (
          <span className="text-sm truncate flex-1">
            {session.title}
          </span>
        )}

        {isActive && !isEditing && (
          <div className="flex space-x-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onStartEdit();
              }}
              className="p-1 text-gray-500 hover:text-gray-700"
            >
              <FiEdit2 size={14} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleDeleteConfirm();
              }}
              className="p-1 text-gray-500 hover:text-gray-700"
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
          <p>Delete this chat?</p>
          <div className="flex justify-end space-x-2 mt-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onCancelEdit();
              }}
              className="px-2 py-1 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500 mt-1">
        {formatDate(session.createdAt)}
      </div>
    </div>
  );
}