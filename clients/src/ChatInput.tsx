interface ChatInputProps {
    value: string;
    isLoading: boolean;
    onChange: (value: string) => void;
    onSend: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
  }
  
  export default function ChatInput({
    value,
    isLoading,
    onChange,
    onSend,
    onKeyDown,
  }: ChatInputProps) {
    return (
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type your message..."
            className="w-full p-3 pr-12 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={1}
            style={{ minHeight: '44px', maxHeight: '200px' }}
          />
          <button
            onClick={onSend}
            disabled={!value.trim() || isLoading}
            className={`absolute right-3 bottom-3 p-1 rounded-full ${
              value.trim() ? 'text-blue-600 hover:bg-blue-50' : 'text-gray-400'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Gemini may display inaccurate info, including about people, so double-check its responses.
        </p>
      </div>
    );
  }