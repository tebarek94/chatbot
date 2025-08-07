import { useState, useEffect, useRef } from 'react';
import { FiHome, FiPlus, FiTrash2, FiEdit2, FiMenu, FiX } from 'react-icons/fi';

// Types
interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  messages: ChatMessage[];
}

// Sub-components

const MessageBubble = ({ message }: { message: ChatMessage }) => {
  return (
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
  );
};

const LoadingIndicator = () => {
  return (
    <div className="flex justify-start">
      <div className="max-w-3xl rounded-lg px-4 py-3 bg-white border border-gray-200">
        <div className="flex space-x-2">
          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></div>
          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
};

const EmptyState = ({ setInput }: { setInput: (value: string) => void }) => {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center max-w-md">
        <h2 className="text-xl font-semibold mb-2">How can I help you today?</h2>
        <p className="text-gray-600">Ask me anything or try one of these examples:</p>
        <div className="mt-4 space-y-2">
          <button 
            onClick={() => setInput("Explain quantum computing in simple terms")}
            className="w-full p-3 text-left rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Explain quantum computing in simple terms
          </button>
          <button 
            onClick={() => setInput("Suggest creative ways to celebrate a birthday")}
            className="w-full p-3 text-left rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Suggest creative ways to celebrate a birthday
          </button>
        </div>
      </div>
    </div>
  );
};

const MessageInput = ({
  input,
  setInput,
  handleSendMessage,
  isLoading
}: {
  input: string;
  setInput: (value: string) => void;
  handleSendMessage: () => void;
  isLoading: boolean;
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="p-4 border-t border-gray-200 bg-white">
      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          className="w-full p-3 pr-12 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          rows={1}
          style={{ minHeight: '44px', maxHeight: '200px' }}
        />
        <button
          onClick={handleSendMessage}
          disabled={!input.trim() || isLoading}
          className={`absolute right-3 bottom-3 p-1 rounded-full ${
            input.trim() ? 'text-blue-600 hover:bg-blue-50' : 'text-gray-400'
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
};

const MobileHeader = ({
  isSidebarOpen,
  setIsSidebarOpen,
  activeSession
}: {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;
  activeSession: ChatSession | null;
}) => {
  return (
    <div className="lg:hidden p-3 border-b border-gray-200 flex items-center justify-between bg-white">
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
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
};

const SessionItem = ({
  session,
  activeSession,
  editingSessionId,
  editTitle,
  setEditTitle,
  startEditing,
  showDeleteConfirm,
  setShowDeleteConfirm,
  handleDeleteSession,
  setActiveSession,
  setIsSidebarOpen,
  saveEdit
}: {
  session: ChatSession;
  activeSession: ChatSession | null;
  editingSessionId: string | null;
  editTitle: string;
  setEditTitle: (value: string) => void;
  startEditing: (session: ChatSession) => void;
  showDeleteConfirm: string | null;
  setShowDeleteConfirm: (value: string | null) => void;
  handleDeleteSession: (id: string) => void;
  setActiveSession: (session: ChatSession) => void;
  setIsSidebarOpen: (value: boolean) => void;
  saveEdit: () => void;
}) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div 
      key={session.id} 
      className={`px-3 py-2 mx-2 rounded-lg cursor-pointer ${
        activeSession?.id === session.id ? 'bg-blue-50' : 'hover:bg-gray-100'
      }`}
      onClick={() => {
        setActiveSession(session);
        setIsSidebarOpen(false);
      }}
    >
      <div className="flex items-center justify-between">
        {editingSessionId === session.id ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={saveEdit}
            onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
            autoFocus
            className="flex-1 bg-transparent outline-none text-sm"
          />
        ) : (
          <span className="text-sm truncate flex-1">
            {session.title}
          </span>
        )}

        {activeSession?.id === session.id && editingSessionId !== session.id && (
          <div className="flex space-x-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                startEditing(session);
              }}
              className="p-1 text-gray-500 hover:text-gray-700"
            >
              <FiEdit2 size={14} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(showDeleteConfirm === session.id ? null : session.id);
              }}
              className="p-1 text-gray-500 hover:text-gray-700"
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {showDeleteConfirm === session.id && (
        <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
          <p>Delete this chat?</p>
          <div className="flex justify-end space-x-2 mt-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteConfirm(null);
              }}
              className="px-2 py-1 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteSession(session.id);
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
};

const Sidebar = ({
  isSidebarOpen,
  sessions,
  activeSession,
  editingSessionId,
  editTitle,
  setEditTitle,
  startEditing,
  showDeleteConfirm,
  setShowDeleteConfirm,
  handleDeleteSession,
  setActiveSession,
  setIsSidebarOpen,
  saveEdit,
  handleNewChat,
  sidebarRef
}: {
  isSidebarOpen: boolean;
  sessions: ChatSession[];
  activeSession: ChatSession | null;
  editingSessionId: string | null;
  editTitle: string;
  setEditTitle: (value: string) => void;
  startEditing: (session: ChatSession) => void;
  showDeleteConfirm: string | null;
  setShowDeleteConfirm: (value: string | null) => void;
  handleDeleteSession: (id: string) => void;
  setActiveSession: (session: ChatSession) => void;
  setIsSidebarOpen: (value: boolean) => void;
  saveEdit: () => void;
  handleNewChat: () => void;
  sidebarRef: React.RefObject<HTMLDivElement>;
}) => {
  return (
    <div 
      ref={sidebarRef}
      className={`fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-30 transform ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 transition-transform duration-200 ease-in-out flex flex-col`}
    >
      <div className="p-4 border-b border-gray-200">
        <button 
          onClick={handleNewChat}
          className="flex items-center justify-center w-full p-3 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
        >
          <FiPlus className="mr-2" />
          <span>New Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {sessions.map(session => (
          <SessionItem
            key={session.id}
            session={session}
            activeSession={activeSession}
            editingSessionId={editingSessionId}
            editTitle={editTitle}
            setEditTitle={setEditTitle}
            startEditing={startEditing}
            showDeleteConfirm={showDeleteConfirm}
            setShowDeleteConfirm={setShowDeleteConfirm}
            handleDeleteSession={handleDeleteSession}
            setActiveSession={setActiveSession}
            setIsSidebarOpen={setIsSidebarOpen}
            saveEdit={saveEdit}
          />
        ))}
      </div>

      <div className="p-4 border-t border-gray-200">
        <button className="flex items-center w-full p-2 rounded-lg hover:bg-gray-100">
          <FiHome className="mr-2" />
          <span>Home</span>
        </button>
      </div>
    </div>
  );
};

const ChatArea = ({
  activeSession,
  isLoading,
  input,
  setInput,
  handleSendMessage,
  messagesEndRef
}: {
  activeSession: ChatSession | null;
  isLoading: boolean;
  input: string;
  setInput: (value: string) => void;
  handleSendMessage: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}) => {
  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeSession?.messages.length === 0 ? (
          <EmptyState setInput={setInput} />
        ) : (
          <div className="space-y-6">
            {activeSession?.messages.map((message, index) => (
              <div 
                key={index} 
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <MessageBubble message={message} />
              </div>
            ))}
            {isLoading && <LoadingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <MessageInput
        input={input}
        setInput={setInput}
        handleSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
};

// Main component
export default function ChatInterface() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const messagesEndRef  = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement | null>(null);

  // Initialize with a default session and load from localStorage
  useEffect(() => {
    const savedSessions = localStorage.getItem('chatSessions');
    if (savedSessions) {
      const parsedSessions = JSON.parse(savedSessions).map((session: any) => ({
        ...session,
        createdAt: new Date(session.createdAt),
        messages: session.messages.map((msg:{ role: string, content: string, timestamp: string }) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }));
      setSessions(parsedSessions);
      setActiveSession(parsedSessions[0]);
    } else {
      const newSession = createNewSession();
      setSessions([newSession]);
      setActiveSession(newSession);
    }
  }, []);

  // Save sessions to localStorage when they change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('chatSessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (isSidebarOpen && 
          sidebarRef.current && 
          !sidebarRef.current.contains(event.target as Node) &&
          !(event.target as Element).closest('.mobile-sidebar-button')) {
        setIsSidebarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSidebarOpen]);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages]);

  const createNewSession = (): ChatSession => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: "New Chat",
      createdAt: new Date(),
      messages: []
    };
    return newSession;
  };

  const handleNewChat = () => {
    const newSession = createNewSession();
    setSessions([newSession, ...sessions]);
    setActiveSession(newSession);
    setIsSidebarOpen(false);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !activeSession) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: input,
      timestamp: new Date()
    };

    // Update active session with user message
    const updatedSession = {
      ...activeSession,
      messages: [...activeSession.messages, userMessage]
    };

    // Update title if it's the first message
    if (activeSession.messages.length === 0) {
      updatedSession.title = input.slice(0, 30);
    }

    setActiveSession(updatedSession);
    setSessions(sessions.map(s => s.id === activeSession.id ? updatedSession : s));
    setInput('');
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: input })
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      
      const modelMessage: ChatMessage = {
        role: "model",
        content: data.data.content,
        timestamp: new Date()
      };

      const completedSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, modelMessage]
      };

      setActiveSession(completedSession);
      setSessions(sessions.map(s => s.id === activeSession.id ? completedSession : s));
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message to chat
      const errorMessage: ChatMessage = {
        role: "model",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      };

      const erroredSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, errorMessage]
      };

      setActiveSession(erroredSession);
      setSessions(sessions.map(s => s.id === activeSession.id ? erroredSession : s));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSession = (id: string) => {
    const newSessions = sessions.filter(session => session.id !== id);
    setSessions(newSessions);
    
    if (activeSession?.id === id) {
      setActiveSession(newSessions[0] || null);
    }
    
    setShowDeleteConfirm(null);
  };

  const startEditing = (session: ChatSession) => {
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const saveEdit = () => {
    if (!editingSessionId) return;
    
    const updatedSessions = sessions.map(session => 
      session.id === editingSessionId 
        ? { ...session, title: editTitle } 
        : session
    );
    
    setSessions(updatedSessions);
    
    if (activeSession?.id === editingSessionId) {
      setActiveSession({ ...activeSession, title: editTitle });
    }
    
    setEditingSessionId(null);
    setEditTitle('');
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800 overflow-hidden">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden" />
      )}

      <Sidebar
        isSidebarOpen={isSidebarOpen}
        sessions={sessions}
        activeSession={activeSession}
        editingSessionId={editingSessionId}
        editTitle={editTitle}
        setEditTitle={setEditTitle}
        startEditing={startEditing}
        showDeleteConfirm={showDeleteConfirm}
        setShowDeleteConfirm={setShowDeleteConfirm}
        handleDeleteSession={handleDeleteSession}
        setActiveSession={setActiveSession}
        setIsSidebarOpen={setIsSidebarOpen}
        saveEdit={saveEdit}
        handleNewChat={handleNewChat}
        sidebarRef ={sidebarRef}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <MobileHeader
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          activeSession={activeSession}
        />

        <ChatArea
          activeSession={activeSession}
          isLoading={isLoading}
          input={input}
          setInput={setInput}
          handleSendMessage={handleSendMessage}
          messagesEndRef={messagesEndRef}
        />
      </div>
    </div>
  );
}