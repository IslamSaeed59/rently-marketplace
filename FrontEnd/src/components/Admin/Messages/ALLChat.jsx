import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  MoreVertical, 
  Image as ImageIcon, 
  ChevronLeft,
  Circle,
  MessageSquare,
  Users
} from "lucide-react";
import { createSocket } from "../../../server/socket";
import { adminGetConversations, getMessages } from "../../../server/ChatApi";

const ALLChat = () => {
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const socket = useRef(null);
  const activeChatIdRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchConversations();
    
    // Admin socket listener to keep track of ALL messages
    socket.current = createSocket();
    
    socket.current.on("receive_message", (message) => {
      if (activeChatIdRef.current === message.conversation_id) {
        setMessages((prev) => {
          const exists = prev.some(m => m.id === message.id);
          if (exists) return prev;
          return [...prev, message];
        });
      }
      fetchConversations();
    });

    return () => {
      if (socket.current) socket.current.disconnect();
    };
  }, []);

  const fetchConversations = async () => {
    try {
      const data = await adminGetConversations();
      setConversations(data);
    } catch (error) {
      console.error("Error fetching admin conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChat = async (chat) => {
    setActiveChat(chat);
    activeChatIdRef.current = chat.id;
    setMessages([]);
    socket.current.emit("join_chat", chat.id);
    try {
      const history = await getMessages(chat.id);
      setMessages(history);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const filteredConversations = conversations.filter(c => 
    `${c.sender_firstname} ${c.sender_lastname} ${c.receiver_firstname} ${c.receiver_lastname}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-100px)] bg-surface rounded-3xl overflow-hidden border border-line shadow-sm">
      {/* Sidebar */}
      <div className={`flex-col bg-white border-r border-line overflow-hidden w-full md:w-80 lg:w-96 ${activeChat ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-navy rounded-xl flex items-center justify-center text-white">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-navy">Global Monitor</h2>
              <p className="text-xs font-bold text-muted first-letter:uppercase">Admin View Only</p>
            </div>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search chats by user..."
              className="w-full bg-surface border-none rounded-2xl py-3.5 pl-12 pr-4 text-sm font-bold text-navy outline-none focus:ring-2 ring-navy/5 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
          {filteredConversations.map((chat) => (
            <button
              key={chat.id}
              onClick={() => handleSelectChat(chat)}
              className={`w-full flex flex-col p-4 rounded-2xl transition-all duration-300 ${activeChat?.id === chat.id ? 'bg-navy text-white shadow-lg' : 'hover:bg-surface'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold first-letter:uppercase tracking-tighter opacity-60">Conversation #{chat.id}</span>
                <span className="text-xs font-bold opacity-60">
                  {chat.last_message_at ? new Date(chat.last_message_at).toLocaleDateString() : ''}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-2">
                <div className="flex -space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 border-2 border-white flex items-center justify-center text-xs font-bold text-blue-600">
                    {chat.sender_firstname[0]}
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-purple-100 border-2 border-white flex items-center justify-center text-xs font-bold text-purple-600">
                    {chat.receiver_firstname[0]}
                  </div>
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className={`text-xs font-bold truncate ${activeChat?.id === chat.id ? 'text-white' : 'text-navy'}`}>
                    {chat.sender_firstname} ↔ {chat.receiver_firstname}
                  </p>
                </div>
              </div>
              <p className={`text-xs font-medium truncate italic ${activeChat?.id === chat.id ? 'text-white/70' : 'text-muted'}`}>
                {chat.last_message || "Empty chat"}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main View Area */}
      <div className={`flex-1 flex flex-col bg-white overflow-hidden ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
        {activeChat ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-line flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => setActiveChat(null)} className="md:hidden p-2 hover:bg-surface rounded-xl">
                  <ChevronLeft size={24} />
                </button>
                <div>
                  <h3 className="font-bold text-navy">Monitoring: {activeChat.sender_firstname} & {activeChat.receiver_firstname}</h3>
                  <p className="text-xs font-bold text-red-500 first-letter:uppercase">Read Only Mode</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-8 space-y-6 bg-surface"
            >
              {messages.map((msg, idx) => {
                const isSender = msg.sender_id === activeChat.sender_id;
                const senderName = isSender ? activeChat.sender_firstname : activeChat.receiver_firstname;
                
                return (
                  <div key={msg.id || idx} className={`flex flex-col ${isSender ? 'items-start' : 'items-end'}`}>
                    <span className="text-xs font-bold text-muted first-letter:uppercase mb-1 px-2">{senderName}</span>
                    <div className={`max-w-[70%] p-4 rounded-2xl text-sm font-medium shadow-sm ${isSender ? 'bg-white text-navy rounded-tl-none border border-line' : 'bg-gray-800 text-white rounded-tr-none'}`}>
                      {msg.message_text}
                    </div>
                    <span className="mt-1.5 text-xs font-bold text-gray-300">
                      {new Date(msg.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Admin Notice */}
            <div className="p-4 bg-yellow-50 border-t border-yellow-100 text-center">
              <p className="text-xs font-bold text-yellow-700 first-letter:uppercase">
                Admins can only monitor conversations for safety and compliance.
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
            <div className="w-24 h-24 bg-surface rounded-3xl flex items-center justify-center mb-6">
              <MessageSquare size={40} className="text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-navy mb-2">Select a Conversation</h3>
            <p className="text-sm text-muted font-bold max-w-xs">
              Monitor all platform interactions in real-time. Select a chat from the sidebar to begin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ALLChat;
