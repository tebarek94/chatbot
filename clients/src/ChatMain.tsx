import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';

interface ChatMainProps {
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export default function ChatMain({ onMenuToggle, isSidebarOpen }: ChatMainProps) {
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <ChatHeader 
        onMenuToggle={onMenuToggle} 
        isSidebarOpen={isSidebarOpen} 
      />
      
      <ChatMessages />
      
      <ChatInput />
    </div>
  );
}