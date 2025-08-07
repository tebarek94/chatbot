export interface ChatMessage {
    role: "user" | "model";
    content: string;
    timestamp: Date;
  }
  
  export interface ChatSession {
    id: string;
    title: string;
    createdAt: Date;
    messages: ChatMessage[];
  }