import { useState, useRef } from 'react';
import ChatSidebar from './ChatSidebar';
import ChatMain from './ChatMain';

export default function ChatLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close sidebar when clicking outside on mobile

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 overflow-hidden">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden" />
      )}

      <ChatSidebar 
        isOpen={isSidebarOpen} 
        sidebarRef={sidebarRef}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <ChatMain 
        onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />
    </div>
  );
}