
import { useState } from 'react';
import { Bot, Send, User } from 'lucide-react';
import { getWebApiBaseUrl, trackEvent } from '../utils/analytics';
import './AIAssistant.css';

function AIAssistant() {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hello! Welcome to INVESQORA AI Assistant. How can I help you today?'
    }
  ]);

  const handleSend = async () => {
    const userMessage = message.trim();

    if (!userMessage || isLoading) return;

    setMessages(prev => [
      ...prev,
      { role: 'user', text: userMessage }
    ]);

    setMessage('');
    setIsLoading(true);
    trackEvent('ai_prompt_sent', { page: 'AI Assistant' });

    try {
      const apiBaseUrl = getWebApiBaseUrl();
      if (!apiBaseUrl) {
        throw new Error('INVESQORA AI backend URL is not configured.');
      }

      const response = await fetch(
        `${apiBaseUrl}/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: userMessage
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'bot',
          text: data.reply
        }
      ]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: 'bot',
          text: error.message || 'Unable to connect to INVESQORA AI. Please try again.'
        }
      ]);

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="ai-page">

      <div className="ai-header">
        <Bot size={30} />

        <div>
          <h2>INVESQORA AI Assistant</h2>
          <p>Your smart investment companion</p>
        </div>
      </div>

      <div className="ai-chat-container">

        <div className="ai-chat-messages">

          {messages.map((msg, index) => (
            <div
              className={`chat-message ${msg.role}`}
              key={index}
            >
              {msg.role === 'bot'
                ? <Bot size={20} />
                : <User size={20} />
              }

              <span>{msg.text}</span>
            </div>
          ))}

          {isLoading && (
            <div className="chat-message bot">
              <Bot size={20} />
              <span>INVESQORA AI is thinking...</span>
            </div>
          )}

        </div>

        <div className="ai-chat-input">

          <input
            type="text"
            placeholder="Ask anything about the stock market..."
            value={message}
            disabled={isLoading}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
          />

          <button
            onClick={handleSend}
            disabled={isLoading}
          >
            <Send size={20} />
          </button>

        </div>

      </div>

    </div>
  );
}

export default AIAssistant;
