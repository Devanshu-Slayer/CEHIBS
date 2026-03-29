import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, ChevronDown } from 'lucide-react';
import { CHATBOT_RESPONSES } from '../utils/constants';
import { DotsLoader } from './Loader';

const QUICK_REPLIES = [
  'How to trigger SOS?',
  'How are hospitals selected?',
  'What does it cost?',
  'Track my ambulance',
];

const getBotResponse = (text) => {
  const lower = text.toLowerCase();
  if (lower.match(/\b(hi|hello|hey|good)\b/))        return CHATBOT_RESPONSES.hello;
  if (lower.match(/\b(sos|emergency|help|call)\b/))   return CHATBOT_RESPONSES.sos;
  if (lower.match(/\b(ambulance|driver|vehicle)\b/))  return CHATBOT_RESPONSES.ambulance;
  if (lower.match(/\b(hospital|bed|icu|oxygen)\b/))   return CHATBOT_RESPONSES.hospital;
  if (lower.match(/\b(cost|price|billing|fee|pay)\b/)) return CHATBOT_RESPONSES.cost;
  if (lower.match(/\b(track|location|gps|map|where)\b/)) return CHATBOT_RESPONSES.track;
  return CHATBOT_RESPONSES.default;
};

const Chatbot = () => {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, from: 'bot', text: "👋 Hi! I'm CEHIBS Assistant. How can I help you today?" }
  ]);
  const [input, setInput]     = useState('');
  const [typing, setTyping]   = useState(false);
  const [unread, setUnread]   = useState(0);
  const bottomRef             = useRef(null);
  const inputRef              = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const timeoutRef = useRef(null);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setInput('');

    const userMsg = { id: Date.now(), from: 'user', text: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    timeoutRef.current = setTimeout(() => {
      const response = getBotResponse(trimmed);

      setTyping(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, from: 'bot', text: response }]);

      if (!open) setUnread(u => u + 1);
    }, 800);
  };

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <>
      {/* Chat popup */}
      {open && (
        <div className="chat-popup">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3"
               style={{ background: 'linear-gradient(135deg, #e53935, #c62828)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold leading-none">CEHIBS Assistant</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                  <p className="text-red-100 text-xs">Online</p>
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white text-opacity-80 hover:text-opacity-100 transition-opacity">
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3" style={{ maxHeight: 300 }}>
            {messages.map((msg) => (
              <div key={msg.id}
                className={`${msg.from === 'user' ? 'chat-msg-user' : 'chat-msg-bot'} animate-fade-in`}>
                {msg.text}
              </div>
            ))}
            {typing && (
              <div className="chat-msg-bot animate-fade-in">
                <DotsLoader color="#8892a4" />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          <div className="px-3 pb-2 flex gap-2 overflow-x-auto scroll-x">
            {QUICK_REPLIES.map((q) => (
              <button key={q}
                onClick={() => sendMessage(q)}
                className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border border-surface-500 text-surface-300 hover:text-white hover:border-emergency-500 hover:text-emergency-500 transition-all whitespace-nowrap"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="px-3 pb-3 flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything…"
              className="flex-1 input-field"
              style={{ padding: '10px 14px', fontSize: 13, borderRadius: 10 }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 disabled:opacity-40"
              style={{
                background: 'linear-gradient(135deg, #e53935, #c62828)',
                boxShadow: '0 2px 8px rgba(229,57,53,0.4)',
              }}>
              <Send size={14} className="text-white" />
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <button className="chat-fab" onClick={() => setOpen(p => !p)}
        style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 999 }}>
        {open ? <ChevronDown size={22} /> : <MessageCircle size={22} />}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white text-emergency-500 text-xs font-bold flex items-center justify-center border-2 border-emergency-500">
            {unread}
          </span>
        )}
      </button>
    </>
  );
};

export default Chatbot;
