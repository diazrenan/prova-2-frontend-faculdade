import React from "react";

interface Props {
  isLoading: boolean;
  error: string | null;
}

const StatusMessage: React.FC<Props> = ({ isLoading, error }) => {
  if (isLoading) return <p style={{ color: "#64748b" }}>⏳ Carregando...</p>;
  if (error) return <p style={{ color: "#ef4444" }}>❌ {error}</p>;
  return null;
};

export default StatusMessage;
