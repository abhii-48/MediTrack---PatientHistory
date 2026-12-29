import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, Loader2, AlertCircle, ChevronDown, Trash2, Upload } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/$/, '');

const SUGGESTED_PROMPTS = [
    "Explain my latest vitals",
    "Are any of my medications conflicting?",
    "What does my latest lab report mean?",
    "What side effects should I watch for?",
    "Is my blood pressure reading normal?",
];

const MessageBubble = ({ msg }) => {
    const isAI = msg.role === 'assistant';
    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex gap-2.5 ${isAI ? 'justify-start' : 'justify-end'}`}
        >
            {isAI && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 mt-0.5 shadow">
                    <Bot size={14} className="text-white" />
                </div>
            )}
            <div
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    isAI
                        ? 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 border border-gray-100 dark:border-slate-700 rounded-tl-sm'
                        : 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white rounded-tr-sm'
                }`}
            >
                {msg.content}
            </div>
        </motion.div>
    );
};

const TypingIndicator = () => (
    <div className="flex gap-2.5 justify-start">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 shadow">
            <Bot size={14} className="text-white" />
        </div>
        <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
    </div>
);

const AiAssistant = () => {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hi! I'm MediTrack AI 🌿 I have access to your medical profile, medications, vitals, and uploaded reports. Ask me anything — I'll give you clear, personalized answers based on your health data.",
        },
    ]);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [open]);

    const sendMessage = async (text) => {
        const userText = text || input.trim();
        if (!userText || loading) return;

        setInput('');
        setError('');

        const newMessages = [...messages, { role: 'user', content: userText }];
        setMessages(newMessages);
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            // The API appends the current message itself; only send earlier turns.
            const conversationHistory = newMessages.slice(1, -1);

            const res = await axios.post(
                `${API_BASE_URL}/api/ai/chat`,
                {
                    message: userText,
                    conversationHistory: conversationHistory.slice(-10),
                },
                { headers: { 'x-auth-token': token } }
            );

            setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
        } catch (err) {
            const errMsg = err.response?.data?.reply || err.response?.data?.msg ||
                (err.code === 'ERR_NETWORK'
                    ? `Can't reach the MediTrack server at ${API_BASE_URL}. Check that the backend is running.`
                    : 'Connection failed. Please try again.');
            setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${errMsg}` }]);
            setError(errMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([{
            role: 'assistant',
            content: "Hi! I'm MediTrack AI 🌿 I have access to your medical profile, medications, vitals, and uploaded reports. Ask me anything — I'll give you clear, personalized answers based on your health data.",
        }]);
        setError('');
    };

    return (
        <>
            {/* Floating Action Button */}
            <motion.button
                onClick={() => setOpen(o => !o)}
                className="fixed bottom-6 right-6 z-[200] w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
                whileTap={{ scale: 0.9 }}
                title="MediTrack AI Assistant"
            >
                <AnimatePresence mode="wait">
                    {open ? (
                        <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                            <X size={22} />
                        </motion.div>
                    ) : (
                        <motion.div key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                            <Bot size={24} />
                        </motion.div>
                    )}
                </AnimatePresence>
                {/* Pulse ring */}
                {!open && (
                    <span className="absolute w-full h-full rounded-full bg-emerald-400 opacity-30 animate-ping" />
                )}
            </motion.button>

            {/* Chat Panel */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                        className="fixed bottom-24 right-6 z-[199] w-[370px] max-h-[580px] flex flex-col rounded-3xl bg-white dark:bg-slate-900 shadow-2xl shadow-black/20 border border-gray-100 dark:border-slate-700 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-4 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                                    <Bot size={20} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-sm">MediTrack AI</h3>
                                    <p className="text-emerald-100 text-[11px] flex items-center gap-1">
                                        <Sparkles size={10} /> Your personal health assistant
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={clearChat}
                                    className="p-1.5 rounded-full hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                                    title="Clear chat"
                                >
                                    <Trash2 size={15} />
                                </button>
                                <button
                                    onClick={() => setOpen(false)}
                                    className="p-1.5 rounded-full hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                                >
                                    <ChevronDown size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Context badge */}
                        <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center gap-2 shrink-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                Connected to your medical profile, vitals & uploaded reports
                            </span>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-slate-950/50">
                            {messages.map((msg, i) => (
                                <MessageBubble key={i} msg={msg} />
                            ))}
                            {loading && <TypingIndicator />}
                            <div ref={bottomRef} />
                        </div>

                        {/* Suggested prompts (shown when only 1 message = greeting) */}
                        {messages.length === 1 && !loading && (
                            <div className="px-4 pb-2 flex flex-wrap gap-1.5 bg-gray-50 dark:bg-slate-950/50 shrink-0">
                                {SUGGESTED_PROMPTS.map((p, i) => (
                                    <button
                                        key={i}
                                        onClick={() => sendMessage(p)}
                                        className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Input */}
                        <div className="px-3 pb-3 pt-2 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 shrink-0">
                            <div className="flex gap-2 items-end">
                                <textarea
                                    ref={inputRef}
                                    rows={1}
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask about your health, medications, test results..."
                                    className="flex-1 resize-none rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm text-gray-800 dark:text-gray-100 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent max-h-28 leading-relaxed placeholder:text-gray-400"
                                    style={{ minHeight: '44px' }}
                                    disabled={loading}
                                />
                                <button
                                    onClick={() => sendMessage()}
                                    disabled={!input.trim() || loading}
                                    className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center hover:from-emerald-400 hover:to-teal-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0 shadow"
                                >
                                    {loading ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        <Send size={15} />
                                    )}
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-400 text-center mt-1.5">
                                AI suggestions are informational — always consult your doctor
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default AiAssistant;
