import { ChatMessage } from '../types';

interface MessageProps {
  message: ChatMessage;
}

export default function Message({ message }: MessageProps) {
  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`max-w-3xl rounded-lg px-4 py-3 ${
          message.role === 'user' 
            ? 'bg-blue-600 text-white' 
            : 'bg-white border border-gray-200'
        }`}
      >
        <div className="whitespace-pre-wrap">
          {message.content}
        </div>
        <div className={`text-xs mt-1 ${
          message.role === 'user' ? 'text-blue-200' : 'text-gray-500'
        }`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}