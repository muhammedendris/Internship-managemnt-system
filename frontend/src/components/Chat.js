import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../services/api';
import './Chat.css';

const Chat = ({ receiverId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    // Poll for new messages every 3 seconds
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [receiverId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await chatAPI.getConversation(receiverId);
      setMessages(res.data.messages);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!newMessage.trim()) return;

    try {
      const res = await chatAPI.sendMessage({
        receiverId,
        message: newMessage
      });

      if (res.data.success) {
        setMessages([...messages, res.data.chat]);
        setNewMessage('');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send message');
    }
  };

  if (loading) {
    return <div className="loading-small">Loading messages...</div>;
  }

  return (
    <div className="chat-container">
      <div className="messages-container">
        {messages.length === 0 ? (
          <p className="no-messages">No messages yet. Start a conversation!</p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={
                msg.sender._id === receiverId ? 'message received' : 'message sent'
              }
            >
              <div className="message-header">
                <strong>{msg.sender.fullName}</strong>
                <span className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="message-content">{msg.message}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-form">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="message-input"
        />
        <button type="submit" className="btn-send">
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;
