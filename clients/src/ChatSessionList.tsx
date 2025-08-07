import { useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import ChatSessionItem from './ChatSessionItem';
import { ChatSession } from '../types';

export default function ChatSessionList() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // Add session loading logic here

  const handleDeleteSession = (id: string) => {
    const newSessions = sessions.filter(session => session.id !== id);
    setSessions(newSessions);
    setShowDeleteConfirm(null);
  };

  const saveEdit = () => {
    if (!editingSessionId) return;
    
    const updatedSessions = sessions.map(session => 
      session.id === editingSessionId 
        ? { ...session, title: editTitle } 
        : session
    );
    
    setSessions(updatedSessions);
    setEditingSessionId(null);
    setEditTitle('');
  };

  return (
    <div className="flex-1 overflow-y-auto py-2">
      {sessions.map(session => (
        <ChatSessionItem
          key={session.id}
          session={session}
          isEditing={editingSessionId === session.id}
          editTitle={editTitle}
          showDeleteConfirm={showDeleteConfirm === session.id}
          onEditTitleChange={setEditTitle}
          onStartEdit={() => {
            setEditingSessionId(session.id);
            setEditTitle(session.title);
          }}
          onSaveEdit={saveEdit}
          onCancelEdit={() => setEditingSessionId(null)}
          onToggleDeleteConfirm={() => 
            setShowDeleteConfirm(showDeleteConfirm === session.id ? null : session.id)
          }
          onDelete={() => handleDeleteSession(session.id)}
        />
      ))}
    </div>
  );
}