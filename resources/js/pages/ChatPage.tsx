import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import Header from '../components/Header.js';
import useAuthGuard from '../hooks/useAuthGuard.js';
import clientApi, { getErrorMessage } from '../api/clientApi.js';
import type { Course } from '../types/models.js';
import type { ClientToServerEvents, ServerToClientEvents, ChatMessagePayload } from '../types/socket.js';
import '../../css/app.css';

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const ChatPage = () => {
  useAuthGuard();

  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessagePayload[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const [typingUserId, setTypingUserId] = useState<number | null>(null);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<AppSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await clientApi.get<Course[]>('/me/courses');
        setEnrolledCourses(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedRoomId === null) return;

    const socket: AppSocket = io(window.location.origin, {
      path: '/socket.io',
      withCredentials: true,
    });

    socketRef.current = socket;
    setMessages([]);
    setOnlineUsers([]);
    setTypingUserId(null);
    setIsConnected(false);

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('chat:join', { roomId: selectedRoomId });
    });

    socket.on('chat:join', ({ onlineUsers: users }) => {
      setOnlineUsers(users);
    });

    socket.on('chat:message', (payload) => {
      setMessages((prev) => [...prev, payload]);
    });

    socket.on('chat:typing', ({ userId }) => {
      setTypingUserId(userId);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setTypingUserId(null), 2000);
    });

    socket.on('chat:error', ({ message }) => {
      setError(message);
    });

    socket.on('disconnect', () => setIsConnected(false));

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      socket.disconnect();
    };
  }, [selectedRoomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const socket = socketRef.current;
    const isReady = socket && selectedRoomId !== null && inputText.trim().length > 0;
    if (!isReady) return;
    socket.emit('chat:message', { roomId: selectedRoomId, text: inputText.trim() });
    setInputText('');
  };

  const handleTyping = () => {
    const socket = socketRef.current;
    if (!socket || selectedRoomId === null) return;
    socket.emit('chat:typing', { roomId: selectedRoomId });
  };

  const selectedCourse = enrolledCourses.find((c) => c.id === selectedRoomId);

  return (
    <>
      <Header />
      <main className="page">
        <div className="container">
          <h1 className="card__title mt-4">Chat em Tempo Real</h1>

          {isLoading && <p className="text-muted mt-4">⏳ Carregando cursos...</p>}
          {error && <p className="form__error mt-2">{error}</p>}

          {!isLoading && (
            <div style={{ display: 'flex', gap: '20px', marginTop: '16px', height: '520px' }}>

              {/* Sidebar */}
              <aside className="card" style={{ width: '220px', flexShrink: 0, overflowY: 'auto', padding: '16px' }}>
                <p className="text-muted" style={{ fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '12px' }}>Meus Cursos</p>
                {enrolledCourses.length === 0 && <p className="text-muted">Sem matrículas.</p>}
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {enrolledCourses.map((course) => (
                    <li
                      key={course.id}
                      onClick={() => { setSelectedRoomId(course.id); setError(null); }}
                      className={selectedRoomId === course.id ? 'btn btn--primary btn--sm' : 'btn btn--ghost btn--sm'}
                      style={{ cursor: 'pointer', textAlign: 'left' }}
                    >
                      {course.name}
                    </li>
                  ))}
                </ul>
              </aside>

              {/* Chat */}
              <section className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
                {selectedRoomId === null && (
                  <p className="text-muted" style={{ padding: '16px' }}>Selecione um curso para entrar no chat.</p>
                )}

                {selectedRoomId !== null && (
                  <>
                    {/* Status bar */}
                    <div style={{ padding: '8px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc' }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: isConnected ? '#22c55e' : '#f59e0b', display: 'inline-block' }} />
                      <span className="text-muted" style={{ fontSize: '0.85rem' }}>{isConnected ? 'Conectado' : 'Conectando...'} — {selectedCourse?.name}</span>
                      {onlineUsers.length > 0 && (
                        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#22c55e', fontWeight: 600 }}>
                          {onlineUsers.length} online
                        </span>
                      )}
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {messages.map((msg, i) => (
                        <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'baseline', flexWrap: 'wrap' }}>
                          <strong style={{ color: '#2563eb', fontSize: '0.85rem' }}>Usuário {msg.userId}</strong>
                          <span>{msg.text}</span>
                          <span className="text-muted" style={{ fontSize: '0.75rem', marginLeft: 'auto' }}>
                            {new Date(msg.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))}
                      <div ref={bottomRef} />
                    </div>

                    {typingUserId !== null && (
                      <p className="text-muted" style={{ padding: '0 16px 4px', fontSize: '0.85rem', fontStyle: 'italic' }}>
                        Usuário {typingUserId} está digitando...
                      </p>
                    )}

                    {/* Input */}
                    <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderTop: '1px solid #e2e8f0' }}>
                      <input
                        type="text"
                        className="form__input"
                        placeholder="Digite sua mensagem..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleTyping}
                      />
                      <button type="submit" className="btn btn--primary" disabled={inputText.trim().length === 0}>
                        Enviar
                      </button>
                    </form>
                  </>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<ChatPage />);
