
import React from 'react';
import { Message, Role } from '../types';
import { BeerIcon, UserIcon } from './IconComponents';

interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading = false }) => {
  const isModel = message.role === Role.Model;

  const wrapperClasses = `flex items-start gap-3 my-4 ${isModel ? 'justify-start' : 'justify-end'}`;
  const messageClasses = `max-w-md md:max-w-lg lg:max-w-2xl px-4 py-3 rounded-2xl ${
    isModel
      ? 'bg-green-900 bg-opacity-80 text-amber-50 rounded-tl-none'
      : 'bg-gray-700 bg-opacity-80 text-white rounded-tr-none'
  }`;

  const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1">
      <span className="w-2 h-2 bg-amber-300 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
      <span className="w-2 h-2 bg-amber-300 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
      <span className="w-2 h-2 bg-amber-300 rounded-full animate-pulse"></span>
    </div>
  );

  return (
    <div className={wrapperClasses}>
      {isModel && (
        <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0">
          <BeerIcon className="w-5 h-5 text-green-900" />
        </div>
      )}
      <div className={`${messageClasses} ${isLoading ? 'p-3' : ''}`}>
        {isLoading && isModel ? (
          <TypingIndicator />
        ) : (
          <p className="text-sm md:text-base whitespace-pre-wrap">{message.content}</p>
        )}
      </div>
      {!isModel && (
        <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0">
          <UserIcon className="w-5 h-5 text-gray-200" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
