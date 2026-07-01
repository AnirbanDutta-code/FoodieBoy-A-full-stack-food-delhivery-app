import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './AiChatBubble.css';
import { aiChat } from '../services/api';
import { addToCartByAI } from '../utils/ai.tools';

const AiChatBubble = ({ cart, setCart }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [messageText, setMessageText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);


  // ========= handel condition action for  ADD_TO_CART
  const handelAction = (action) => {
    switch (action.type) {
      case "ADD_TO_CART":
        addToCartByAI(action.payload.item, cart, setCart);
        break;
      default:
        console.log("Unknown action");
    }

  }

  // scroll for new massage
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);


  //==== handel massage submit to FoodieAI=== 
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || isLoading) return;

    const userMessageText = messageText;
    setMessageText("");
    setError("");
    setMessages((prev) => [...prev, { message: userMessageText, author: 'user' }]);
    setIsLoading(true);

    try {
      const response = await aiChat.chatWithModel({ message: userMessageText });
      console.log(response)

      if (response.data && response.data.statusCode === 200) {
        const botText = response.data.data.text;

        if (response.data.data.action?.type) {
          // here is calling action handeling
          handelAction(response.data.data.action)
        }
        setMessages((prev) => [...prev, { message: botText, author: 'bot' }]);
      } else {
        setError("Failed to get response");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setMessageText(e.target.value);
  };

  // ==== handel close icon action====
  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 280); // matches the 0.3s CSS animation slightly early to avoid flicker
  };

  return (
    <div className="ai-chat-container">
      {/* chat window */}
      {(isOpen || isClosing) && (
        <div className={`ai-chat-window ${isClosing ? 'closing' : ''}`}>
          {/* chat header */}
          <div className="ai-chat-header">
            <div className="ai-chat-title">
              <div className="ai-bot-icon">
                <Bot size={24} color="white" />
              </div>
              <h3>FoodieAI</h3>
            </div>
            <button className="ai-close-btn" onClick={handleClose}>
              <X size={20} />
            </button>
          </div>
          {/* message history */}
          <div className="ai-chat-messages">
            <div className="ai-message bot">
              <p>Hi! I am FoodieAI. How can I help you order today?</p>
            </div>
            {messages.map((msg, idx) => (
              <div key={idx} className={`ai-message ${msg.author === 'user' ? 'user' : 'bot'}`}>
                {msg.author === 'bot' ? (
                  <div className="ai-markdown-body">
                    <ReactMarkdown>{msg.message}</ReactMarkdown>
                  </div>
                ) : (
                  <p>{msg.message}</p>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="ai-message bot">
                <div className="ai-typing-indicator">
                  <span /><span /><span />
                </div>
              </div>
            )}
            {error && (
              <div className="ai-message bot error-msg">
                <p style={{ color: 'red' }}>{error}</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          {/* message input form */}
          <form onSubmit={handleSubmit} className="ai-chat-input-area">
            <input
              type="text"
              placeholder="Type a message..."
              className="ai-chat-input"
              value={messageText}
              onChange={handleChange}
            />
            <button type="submit" className="ai-send-btn">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* open chat button */}
      <button
        className={`ai-chat-bubble-btn ${isOpen || isClosing ? 'hidden' : ''}`}
        onClick={() => setIsOpen(true)}
      >
        <Bot size={28} />
      </button>
    </div>
  );
};

export default AiChatBubble;
