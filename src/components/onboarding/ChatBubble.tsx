import React from 'react';

interface ChatBubbleProps {
  message: string;
  sender: 'coach' | 'user';
  delay?: number;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, sender, delay = 0 }) => {
  const isCoach = sender === 'coach';

  return (
    <div
      className="animate-fade-in"
      style={{
        display: 'flex',
        justifyContent: isCoach ? 'flex-start' : 'flex-end',
        marginBottom: '16px',
        animationDelay: `${delay}ms`,
        opacity: 0,
        zIndex: 1,
      }}
    >
      <div
        className="glass"
        style={{
          maxWidth: '85%',
          padding: '14px 18px',
          borderRadius: isCoach ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
          background: isCoach ? 'rgba(255, 255, 255, 0.05)' : 'linear-gradient(135deg, var(--primary) 0%, #0891b2 100%)',
          color: isCoach ? 'var(--text)' : '#04080f',
          border: isCoach ? '1px solid rgba(255, 255, 255, 0.07)' : 'none',
          boxShadow: isCoach ? '0 4px 10px rgba(0, 0, 0, 0.1)' : '0 4px 14px rgba(6, 182, 212, 0.25)',
          fontSize: '0.95rem',
          lineHeight: '1.45',
          fontWeight: isCoach ? 400 : 500,
        }}
      >
        {message}
      </div>
    </div>
  );
};
export default ChatBubble;
