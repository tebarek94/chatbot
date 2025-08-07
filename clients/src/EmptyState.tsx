interface EmptyStateProps {
    onExampleClick: (example: string) => void;
  }
  
  export default function EmptyState({ onExampleClick }: EmptyStateProps) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold mb-2">How can I help you today?</h2>
          <p className="text-gray-600">Ask me anything or try one of these examples:</p>
          <div className="mt-4 space-y-2">
            <button 
              onClick={() => onExampleClick("Explain quantum computing in simple terms")}
              className="w-full p-3 text-left rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Explain quantum computing in simple terms
            </button>
            <button 
              onClick={() => onExampleClick("Suggest creative ways to celebrate a birthday")}
              className="w-full p-3 text-left rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Suggest creative ways to celebrate a birthday
            </button>
          </div>
        </div>
      </div>
    );
  }