import { useState } from 'react';

import {
  Bot,
  Send,
  User,
  Sparkles,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';

function AIInvestmentAssistant() {

  const [message, setMessage] = useState('');

  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Hello! Welcome to EquityNest AI Assistant. I can help you understand investments, stocks, portfolio performance and risk. How can I help you today?'
    }
  ]);

  const suggestions = [
    'How can I diversify my portfolio?',
    'Explain investment risk',
    'What is portfolio diversification?',
    'How should beginners start investing?'
  ];

  const getResponse = (question) => {

    const text = question.toLowerCase();

    if (text.includes('diversif')) {
      return 'Portfolio diversification means spreading your investments across different assets and sectors instead of investing all your money in one stock. It can help reduce concentration risk.';
    }

    if (text.includes('risk')) {
      return 'Investment risk is the possibility of losing money or receiving lower returns than expected. Diversification and understanding your investments can help manage risk.';
    }

    if (text.includes('beginner') || text.includes('start')) {
      return 'Beginners should first understand basic investment concepts, set financial goals, learn about risk and research investments before making decisions.';
    }

    if (text.includes('portfolio')) {
      return 'A portfolio is a collection of investments such as stocks and other assets. Monitoring asset allocation, performance and risk can help you understand your portfolio.';
    }

    return 'That is a great question! I can help explain investment concepts, portfolio diversification, stock market basics and risk management. Please provide more details about what you would like to understand.';
  };

  const sendMessage = (customMessage) => {

    const question = customMessage || message;

    if (!question.trim()) return;

    const userMessage = {
      role: 'user',
      text: question
    };

    const aiMessage = {
      role: 'ai',
      text: getResponse(question)
    };

    setMessages(prev => [
      ...prev,
      userMessage,
      aiMessage
    ]);

    setMessage('');

  };

  return (

    <div className="ai-assistant-page">

      {/* Header */}

      <div className="ai-assistant-header">

        <div>
          <h2>AI Investment Assistant</h2>
          <p>Your intelligent companion for smarter investment decisions.</p>
        </div>

        <span className="ai-powered-badge">
          <Sparkles size={15} />
          AI Powered
        </span>

      </div>

      {/* AI Welcome Card */}

      <div className="ai-welcome-card">

        <div className="ai-welcome-icon">
          <Bot size={35} />
        </div>

        <div>
          <h2>Welcome to EquityNest AI</h2>
          <p>
            Get investment education, portfolio guidance
            and insights through an intelligent assistant.
          </p>
        </div>

      </div>

      {/* Suggestions */}

      <div className="ai-suggestions">

        <h3>Suggested Questions</h3>

        <div className="ai-suggestion-list">

          {suggestions.map((item, index) => (

            <button
              key={index}
              onClick={() => sendMessage(item)}
            >
              <Sparkles size={15} />
              {item}
            </button>

          ))}

        </div>

      </div>

      {/* Chat Section */}

      <div className="ai-chat-card">

        <div className="ai-chat-heading">

          <div className="ai-chat-avatar">
            <Bot size={21} />
          </div>

          <div>
            <h3>EquityNest Assistant</h3>
            <span>Investment Support</span>
          </div>

        </div>

        <div className="ai-chat-messages">

          {messages.map((msg, index) => (

            <div
              key={index}
              className={`ai-message ${msg.role}`}
            >

              <div className="message-avatar">

                {msg.role === 'ai'
                  ? <Bot size={19} />
                  : <User size={19} />
                }

              </div>

              <div className="message-content">
                {msg.text}
              </div>

            </div>

          ))}

        </div>

        {/* Message Input */}

        <div className="ai-chat-input">

          <input
            type="text"
            placeholder="Ask anything about investments..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendMessage();
            }}
          />

          <button onClick={() => sendMessage()}>
            <Send size={19} />
          </button>

        </div>

      </div>

      {/* Information */}

      <div className="ai-disclaimer">

        <ShieldCheck size={20} />

        <p>
          This is a demonstration assistant with predefined responses.
          It does not provide personalized financial advice or real-time
          market predictions.
        </p>

      </div>

    </div>

  );

}

export default AIInvestmentAssistant;