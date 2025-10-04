
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Message, Role } from './types';
import { SYSTEM_INSTRUCTION } from './constants';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.Model,
      content: '¡Hola, amante de la cerveza! Soy el bot de Green Hops. ¿En qué puedo ayudarte hoy? Pregúntame sobre nuestras cervezas, horarios, o cualquier otra cosa.',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const initializeChat = useCallback(async () => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Error al inicializar el chat. Por favor, verifica la configuración de la API Key.');
    }
  }, []);

  useEffect(() => {
    initializeChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim() || isLoading || !chatRef.current) return;

    setIsLoading(true);
    setError(null);

    const userMessage: Message = { role: Role.User, content: userInput };
    setMessages(prev => [...prev, userMessage]);

    try {
      const chat = chatRef.current;
      const stream = await chat.sendMessageStream({ message: userInput });

      let currentModelResponse = '';
      setMessages(prev => [...prev, { role: Role.Model, content: '' }]);

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        currentModelResponse += chunkText;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = currentModelResponse;
          return newMessages;
        });
      }
    } catch (e) {
      console.error(e);
      const errorMessage = 'Lo siento, ocurrió un error al procesar tu solicitud. Por favor, intenta de nuevo.';
      setError(errorMessage);
      setMessages(prev => [...prev, { role: Role.Model, content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-amber-50 font-sans">
      <Header />
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-cover bg-center"
        style={{ backgroundImage: "url('https://picsum.photos/1920/1080?blur=5&grayscale')" }}
      >
        <div className="bg-black bg-opacity-60 p-4 rounded-lg">
          {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} />
          ))}
          {isLoading && messages[messages.length - 1].role === Role.User && (
             <ChatMessage message={{ role: Role.Model, content: '...' }} isLoading={true} />
          )}
        </div>
      </div>
      {error && (
        <div className="bg-red-800 text-white p-2 text-center text-sm">
          {error}
        </div>
      )}
      <div className="p-4 bg-gray-800 border-t border-green-700">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default App;
