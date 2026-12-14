export interface ChatJoinPayload {
  roomId: number;
  userId: number;
  onlineUsers: number[];
}

export interface ChatMessagePayload {
  roomId: number;
  userId: number;
  text: string;
  createdAt: string;
}

export interface ChatTypingPayload {
  roomId: number;
  userId: number;
}

export interface ChatErrorPayload {
  message: string;
}

export interface ClientToServerEvents {
  'chat:join': (payload: { roomId: number }) => void;
  'chat:message': (payload: { roomId: number; text: string }) => void;
  'chat:typing': (payload: { roomId: number }) => void;
}

export interface ServerToClientEvents {
  'chat:join': (payload: ChatJoinPayload) => void;
  'chat:message': (payload: ChatMessagePayload) => void;
  'chat:typing': (payload: ChatTypingPayload) => void;
  'chat:error': (payload: ChatErrorPayload) => void;
}
