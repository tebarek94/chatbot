import { FiHome, FiPlus } from 'react-icons/fi';
import ChatSessionList from './ChatSessionList';

interface ChatSidebarProps {
  isOpen: boolean;
  sidebarRef: React.RefObject<HTMLDivElement>;
  onClose: () => void;
}

export default function ChatSidebar({ isOpen, sidebarRef, onClose }: ChatSidebarProps) {
  return (
    <div 
      ref={sidebarRef}
      className={`fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-30 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col`}
    >
      <div className="p-4 border-b border-gray-200">
        <button 
          onClick={onClose}
          className="flex items-center justify-center w-full p-3 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
        >
          <FiPlus className="mr-2" />
          <span>New Chat</span>
        </button>
      </div>

      <ChatSessionList />

      <div className="p-4 border-t border-gray-200">
        <button className="flex items-center w-full p-2 rounded-lg hover:bg-gray-100">
          <FiHome className="mr-2" />
          <span>Home</span>
        </button>
      </div>
    </div>
  );
}