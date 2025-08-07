import { useRef, useEffect } from 'react';
import Message from './Message';
import LoadingIndicator from './LoadingIndicator';
import { ChatMessage } from './types';
import EmptyState from './EmptyState';

export default function ChatMessages() {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4">
      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-6">
          {messages.map((message, index) => (
            <Message 
              key={index}
              message={message}
            />
          ))}
          {isLoading && <LoadingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
}