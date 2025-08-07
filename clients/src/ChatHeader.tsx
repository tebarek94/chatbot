import { FiMenu, FiX } from 'react-icons/fi';

interface ChatHeaderProps {
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export default function ChatHeader({ onMenuToggle, isSidebarOpen }: ChatHeaderProps) {
  return (
    <div className="lg:hidden p-3 border-b border-gray-200 flex items-center justify-between bg-white">
      <button 
        onClick={onMenuToggle}
        className="p-2 rounded-lg hover:bg-gray-100 mobile-sidebar-button"
      >
        {isSidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
      </button>
      <h1 className="text-lg font-medium truncate max-w-xs">
        {activeSession?.title || 'New Chat'}
      </h1>
      <div className="w-10"></div> {/* Spacer for alignment */}
    </div>
  );
}