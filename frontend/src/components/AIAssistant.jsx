import React, { useState, useEffect, useRef } from 'react';
import { aiService } from '../services/aiService';

const TypewriterMarkdown = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text.charAt(index));
        setIndex(i => i + 1);
      }, 10);
      return () => clearTimeout(timeout);
    }
  }, [index, text]);

  return <NativeMarkdown text={displayedText} />;
};

const NativeMarkdown = ({ text }) => {
  if (!text) return null;
  // Basic regex parser for bold, italic, lists, and linebreaks
  const formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
    
  return <div className="markdown-body" dangerouslySetInnerHTML={{ __html: formatted }} />;
};

const AIAssistant = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ id: 1, sender: 'ai', text: "Hello, Commander. I am your Emergency AI Assistant powered by Spring AI. How can I assist you today?", timestamp: new Date() }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  const suggestedQuestions = [
    "Flood Safety",
    "Earthquake Safety",
    "Cyclone",
    "Nearest Shelter",
    "Emergency Kit",
    "Evacuation",
    "First Aid"
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  const handleSend = async (query) => {
    if (!query.trim()) return;
    const userMsg = { id: Date.now(), sender: 'user', text: query, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
        const aiRes = await aiService.getChatResponse(query);
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: aiRes.text, timestamp: aiRes.timestamp, streaming: true }]);
    } catch (err) {
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: "Error: " + (err.response?.data?.message || err.message || "Failed to communicate with AI."), timestamp: new Date(), streaming: false }]);
    } finally {
        setTyping(false);
    }
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <>
      <div 
        onClick={() => setOpen(true)}
        className="glass-card pulse"
        style={{
          position: 'fixed', bottom: 110, right: 30, width: 64, height: 64, borderRadius: '50%',
          display: open ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', 
          cursor: 'pointer', zIndex: 9998, background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', color: 'white',
          boxShadow: '0 8px 32px rgba(37, 99, 235, 0.4)',
          transition: 'all 0.3s ease'
        }}
        title="Open AI Assistant"
      >
        <span style={{ fontSize: 28 }}>🤖</span>
      </div>

      {open && (
        <div className="glass-card animate-slide-up" style={{
          position: 'fixed', bottom: 24, right: 24, width: '90%', maxWidth: 400, height: 600, maxHeight: '85vh', zIndex: 10000,
          display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0,
          boxShadow: '0 12px 48px rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)',
          background: 'var(--bg-surface)', borderRadius: 20
        }}>
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #1E3A8A, #1D4ED8)', color: 'white', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 22 }}>🤖</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-ui)', letterSpacing: '0.3px', fontSize: 15 }}>Copilot AI</span>
                <span style={{ fontSize: 11, opacity: 0.8, fontWeight: 500 }}>Emergency Operations Command</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn-icon" onClick={() => setMessages([{ id: Date.now(), sender: 'ai', text: "Chat history cleared. How can I help you?", timestamp: new Date() }])} style={{ color: 'white', opacity: 0.8, fontSize: 16 }} title="Clear Chat">🔄</button>
              <button className="btn-icon" onClick={() => setOpen(false)} style={{ color: 'white', fontSize: 16 }}>✖</button>
            </div>
          </div>

          {/* Chat History */}
          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 20, background: 'var(--bg-panel)' }}>
            {messages.map(m => (
              <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '88%', padding: '12px 16px', borderRadius: 16, fontSize: 14, lineHeight: '1.6',
                  background: m.sender === 'user' ? 'linear-gradient(135deg, #2563EB, #1D4ED8)' : 'rgba(255,255,255,0.06)',
                  color: m.sender === 'user' ? 'white' : 'var(--text-primary)',
                  borderBottomRightRadius: m.sender === 'user' ? 4 : 16,
                  borderBottomLeftRadius: m.sender === 'ai' ? 4 : 16,
                  border: m.sender === 'ai' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  {m.sender === 'ai' && m.streaming ? (
                    <TypewriterMarkdown text={m.text} />
                  ) : m.sender === 'ai' ? (
                    <NativeMarkdown text={m.text} />
                  ) : (
                    m.text
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6, padding: '0 4px' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {m.sender === 'ai' && (
                    <button onClick={() => copyText(m.text)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, padding: 0 }} title="Copy Response">📋</button>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '14px 18px', background: 'rgba(255,255,255,0.06)', borderRadius: 16, width: 'fit-content' }}>
                <span className="pulse" style={{ width: 8, height: 8, background: 'var(--text-secondary)', borderRadius: '50%' }} />
                <span className="pulse" style={{ width: 8, height: 8, background: 'var(--text-secondary)', borderRadius: '50%', animationDelay: '0.2s' }} />
                <span className="pulse" style={{ width: 8, height: 8, background: 'var(--text-secondary)', borderRadius: '50%', animationDelay: '0.4s' }} />
              </div>
            )}
          </div>

          {/* Suggested Questions */}
          <div style={{ padding: '12px 16px', display: 'flex', gap: 8, overflowX: 'auto', background: 'var(--bg-surface)', borderTop: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'nowrap', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
            {suggestedQuestions.map((q, i) => (
              <button key={i} onClick={() => handleSend(q)} style={{
                padding: '8px 14px', background: 'rgba(255,255,255,0.03)', 
                border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20, color: 'var(--text-secondary)', 
                fontSize: 12, cursor: 'pointer', transition: 'all 0.2s ease', flexShrink: 0
              }}
              onMouseOver={(e) => { e.target.style.background = 'rgba(255,255,255,0.08)'; e.target.style.color = 'var(--text-primary)'; }}
              onMouseOut={(e) => { e.target.style.background = 'rgba(255,255,255,0.03)'; e.target.style.color = 'var(--text-secondary)'; }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div style={{ padding: '16px 20px', background: 'var(--bg-surface)', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 12, alignItems: 'center' }}>
            <input 
              type="text" value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend(input)}
              placeholder="Message Copilot AI..."
              style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', padding: '14px 16px', borderRadius: 24, color: 'var(--text-primary)', outline: 'none', fontSize: 14, transition: 'all 0.2s ease' }}
              onFocus={(e) => e.target.style.border = '1px solid var(--accent-blue)'}
              onBlur={(e) => e.target.style.border = '1px solid rgba(255,255,255,0.1)'}
            />
            <button onClick={() => handleSend(input)} disabled={!input.trim() || typing} style={{
              background: input.trim() && !typing ? 'var(--accent-blue)' : 'rgba(255,255,255,0.1)', 
              color: input.trim() && !typing ? 'white' : 'rgba(255,255,255,0.3)', 
              border: 'none', width: 44, height: 44, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !typing ? 'pointer' : 'default', transition: 'all 0.3s ease'
            }}>
              <span style={{ transform: 'translateX(2px)' }}>➤</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;
