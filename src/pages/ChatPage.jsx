import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useUser } from '../context/UserContext';
import { Send, ArrowLeft } from 'lucide-react';
import { io } from 'socket.io-client';

const ChatPage = () => {
    const { conversationId } = useParams();
    const { user } = useUser();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [conversationInfo, setConversationInfo] = useState(null);
    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    useEffect(() => {
        if (!user || !conversationId) return;

        axios.get(`/api/conversations/${conversationId}`).then(res => setConversationInfo(res.data));
        axios.get(`/api/conversations/${conversationId}/messages`).then(res => setMessages(res.data));

        const socketURL = window.location.hostname === 'localhost' ? '' : 'https://projecttriangle-backend.onrender.com';
        socketRef.current = io(socketURL);
        socketRef.current.emit('join_room', `conversation-${conversationId}`);

        socketRef.current.on('receive_message', (incomingMessage) => {
            if (String(incomingMessage.conversation_id) === String(conversationId)) {
                setMessages(prev => [...prev, incomingMessage]);
            }
        });

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [conversationId, user]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        const tempMessageText = newMessage;
        setNewMessage('');
        try {
            await axios.post(`/api/conversations/${conversationId}/messages`, { message_text: tempMessageText });
        } catch (err) {
            console.error("Could not send message:", err);
            setNewMessage(tempMessageText);
        }
    };
    
    return (
        <div className="flex flex-col h-screen bg-gray-900 text-white">
            <header className="bg-gray-800 p-4 border-b border-gray-700 flex items-center">
                <Link to="/dashboard" className="mr-4 hover:text-emerald-400"><ArrowLeft size={20} /></Link>
                <h1 className="text-lg font-semibold">Chat with {conversationInfo?.other_participant_name || '...'}</h1>
            </header>
            <main className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-4">
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
                            <p className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.sender_id === user.id ? 'bg-emerald-800' : 'bg-gray-700'}`}>{msg.message_text}</p>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </main>
            <footer className="bg-gray-800 p-4 border-t border-gray-700">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your message..." className="flex-1 bg-gray-700 border border-gray-600 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 outline-none" />
                    <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 p-3 rounded-lg"><Send size={18}/></button>
                </form>
            </footer>
        </div>
    );
};

export default ChatPage;