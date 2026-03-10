import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { io } from "socket.io-client";
import axios from "axios";

const ChatCenter = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [conversations, setConversations] = useState([]);
    const [hasNewMessage, setHasNewMessage] = useState(false);
    const { user } = useUser();
    const socketRef = useRef(null);

    useEffect(() => {
        if (!user) return;

        const socketURL = window.location.hostname === 'localhost' ? '' : 'https://projecttriangle-backend.onrender.com';
        socketRef.current = io(socketURL);
        socketRef.current.emit('join_notification_room', user.id);

        socketRef.current.on('new_message_notification', () => {
            setHasNewMessage(true);
        });

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, [user]);

    const fetchConversations = async () => {
        try {
            const res = await axios.get('/api/conversations/my-conversations');
            setConversations(res.data);
        } catch (error) {
            console.error("Failed to fetch conversations", error);
        }
    };

    const handleOpen = () => {
        setIsOpen(true);
        setHasNewMessage(false);
        fetchConversations();
    };

    const handleClose = () => setIsOpen(false);
    
    return (
        <>
            <button
                onClick={handleOpen}
                className="fixed bottom-6 right-6 bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-4 rounded-full shadow-lg hover:scale-105 transition-transform z-50"
            >
                <MessageSquare size={22} />
                {hasNewMessage && (
                    <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-white" />
                )}
            </button>

            {isOpen && (
                <div className="fixed bottom-20 right-6 bg-gray-900 border border-gray-700 rounded-2xl w-80 shadow-2xl overflow-hidden z-50 animate-fadeIn">
                    <div className="flex justify-between items-center px-4 py-3 border-b border-gray-700">
                        <h3 className="text-emerald-400 font-medium text-sm">Recent Chats</h3>
                        <button onClick={handleClose}>
                            <X size={18} className="text-gray-400 hover:text-red-400" />
                        </button>
                    </div>
                    <div className="text-gray-300 text-sm max-h-80 overflow-y-auto">
                        {conversations.length > 0 ? (
                            <ul className="divide-y divide-gray-800">
                                {conversations.map((convo) => (
                                    <li key={convo.id}>
                                        <Link to={`/chat/${convo.id}`} onClick={handleClose} className="block px-4 py-3 hover:bg-gray-800 transition-colors">
                                            <p className="font-semibold text-white truncate">{convo.other_participant_name}</p>
                                            <p className="text-xs text-gray-400">{convo.order_id ? `Order #${convo.order_id}` : 'General Chat'}</p>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="p-4 text-center">No recent conversations yet.</p>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatCenter;