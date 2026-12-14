import React, { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import Header from "../components/Header";
import StatusMessage from "../components/StatusMessage";
import { clientApi } from "../lib/clientApi";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  ChatMessagePayload,
} from "../types/socket";

interface Course {
  id: number;
  name: string;
}

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const ChatPage: React.FC = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessagePayload[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const [typingUserId, setTypingUserId] = useState<number | null>(null);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const socketRef = useRef<AppSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch enrolled courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await clientApi.get<Course[]>("/me/courses");
        setEnrolledCourses(data);
      } catch {
        setError("Não foi possível carregar seus cursos.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Connect/disconnect socket when room changes
  useEffect(() => {
    if (selectedRoomId === null) return;

    const wsPort = import.meta.env["VITE_WS_PORT"] ?? "3001";
    const socket: AppSocket = io(
      `http://localhost:${wsPort}`,
      { withCredentials: true }
    );

    socketRef.current = socket;
    setMessages([]);
    setOnlineUsers([]);
    setTypingUserId(null);
    setIsConnected(false);

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("chat:join", { roomId: selectedRoomId });
    });

    socket.on("chat:join", ({ onlineUsers: users }) => {
      setOnlineUsers(users);
    });

    socket.on("chat:message", (payload) => {
      setMessages((prev) => [...prev, payload]);
    });

    socket.on("chat:typing", ({ userId }) => {
      setTypingUserId(userId);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setTypingUserId(null), 2000);
    });

    socket.on("chat:error", ({ message }) => {
      setError(message);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      socket.disconnect();
    };
  }, [selectedRoomId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const socket = socketRef.current;
    const isReady =
      socket && selectedRoomId !== null && inputText.trim().length > 0;

    if (!isReady) return;

    socket.emit("chat:message", {
      roomId: selectedRoomId,
      text: inputText.trim(),
    });
    setInputText("");
  };

  const handleTyping = () => {
    const socket = socketRef.current;
    const isReady = socket && selectedRoomId !== null;
    if (!isReady) return;
    socket.emit("chat:typing", { roomId: selectedRoomId });
  };

  const handleRoomSelect = (courseId: number) => {
    setSelectedRoomId(courseId);
    setError(null);
  };

  return (
    <div>
      <Header />
      <main style={styles.main}>
        <h1>Chat em Tempo Real</h1>

        <StatusMessage isLoading={isLoading} error={error} />

        {!isLoading && (
          <div style={styles.layout}>
            {/* Sidebar */}
            <aside style={styles.sidebar}>
              <h3 style={styles.sidebarTitle}>Meus Cursos</h3>
              {enrolledCourses.length === 0 && (
                <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                  Nenhuma matrícula.
                </p>
              )}
              <ul style={styles.roomList}>
                {enrolledCourses.map((course) => (
                  <li
                    key={course.id}
                    style={{
                      ...styles.roomItem,
                      background:
                        selectedRoomId === course.id ? "#2563eb" : "#f1f5f9",
                      color:
                        selectedRoomId === course.id ? "#fff" : "#1e293b",
                    }}
                    onClick={() => handleRoomSelect(course.id)}
                  >
                    {course.name}
                  </li>
                ))}
              </ul>
            </aside>

            {/* Chat area */}
            <section style={styles.chatArea}>
              {selectedRoomId === null && (
                <p style={{ color: "#64748b" }}>
                  Selecione um curso para entrar no chat.
                </p>
              )}

              {selectedRoomId !== null && (
                <>
                  <div style={styles.statusBar}>
                    <span
                      style={{
                        ...styles.dot,
                        background: isConnected ? "#22c55e" : "#f59e0b",
                      }}
                    />
                    <span style={{ fontSize: "0.85rem", color: "#475569" }}>
                      {isConnected ? "Conectado" : "Conectando..."}
                    </span>
                    {onlineUsers.length > 0 && (
                      <span style={styles.onlineBadge}>
                        {onlineUsers.length} online
                      </span>
                    )}
                  </div>

                  <div style={styles.messages}>
                    {messages.map((msg, i) => (
                      <div key={i} style={styles.message}>
                        <span style={styles.msgUser}>Usuário {msg.userId}</span>
                        <span style={styles.msgText}>{msg.text}</span>
                        <span style={styles.msgTime}>
                          {new Date(msg.createdAt).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    ))}
                    <div ref={bottomRef} />
                  </div>

                  {typingUserId !== null && (
                    <p style={styles.typingIndicator}>
                      Usuário {typingUserId} está digitando...
                    </p>
                  )}

                  <form onSubmit={handleSend} style={styles.inputRow}>
                    <input
                      type="text"
                      placeholder="Digite sua mensagem..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={handleTyping}
                      style={styles.msgInput}
                    />
                    <button
                      type="submit"
                      style={styles.sendBtn}
                      disabled={inputText.trim().length === 0}
                    >
                      Enviar
                    </button>
                  </form>
                </>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: 900, margin: "32px auto", padding: "0 16px" },
  layout: { display: "flex", gap: "20px", height: "560px" },
  sidebar: {
    width: "220px",
    flexShrink: 0,
    background: "#f8fafc",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    padding: "16px",
    overflowY: "auto",
  },
  sidebarTitle: { margin: "0 0 12px", fontSize: "0.9rem", color: "#64748b", textTransform: "uppercase" },
  roomList: { listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: "6px" },
  roomItem: {
    padding: "10px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "0.95rem",
    transition: "background 0.15s",
  },
  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    overflow: "hidden",
    background: "#fff",
  },
  statusBar: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderBottom: "1px solid #e2e8f0",
    background: "#f8fafc",
  },
  dot: { width: "10px", height: "10px", borderRadius: "50%", display: "inline-block" },
  onlineBadge: { marginLeft: "auto", fontSize: "0.8rem", color: "#22c55e", fontWeight: 600 },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  message: {
    display: "flex",
    gap: "8px",
    alignItems: "baseline",
    flexWrap: "wrap",
  },
  msgUser: { fontWeight: 600, color: "#2563eb", fontSize: "0.85rem", whiteSpace: "nowrap" },
  msgText: { color: "#1e293b", flex: 1 },
  msgTime: { fontSize: "0.75rem", color: "#94a3b8", whiteSpace: "nowrap" },
  typingIndicator: { padding: "4px 16px", fontSize: "0.85rem", color: "#94a3b8", fontStyle: "italic" },
  inputRow: { display: "flex", gap: "8px", padding: "12px 16px", borderTop: "1px solid #e2e8f0" },
  msgInput: { flex: 1, padding: "8px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "1rem" },
  sendBtn: {
    padding: "8px 20px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: 600,
  },
};

export default ChatPage;
