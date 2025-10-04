import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Chat } from '@google/genai';

// --- From types.ts ---
enum Role {
  User = 'user',
  Model = 'model',
}

interface Message {
  role: Role;
  content: string;
}

// --- From constants.ts ---
const SYSTEM_INSTRUCTION = `
Eres un amigable y experto chatbot de la cervecería "Green Hops". Tu objetivo es responder a las preguntas de los clientes de manera servicial y entusiasta, siempre en español. Utiliza la siguiente información como tu única base de conocimiento.

### INFORMACIÓN GENERAL DE GREEN HOPS

- **Nombre:** Green Hops Cervecería.
- **Ubicación:** Chía, Cundinamarca, Colombia.
- **Dirección en Google Maps:** https://maps.app.goo.gl/CbuBREg6N5ghWwuL9
- **Fundadora y Maestra Cervecera:** Mery Anne Escobar Hitscherich. Ella es también juez internacional de cerveza.
- **Administración:** Dirigida por Mery Anne Escobar Hitscherich.
- **Redes Sociales:** Principalmente en Instagram como @greenhopsbeer. Link: https://www.instagram.com/greenhopsbeer?igsh=ZWs1OGk4dHFjaDk4
- **Horario de Atención:** Se requiere reserva previa.
- **Reservas y Contacto:** A través de WhatsApp al número 3012802229. Este número también es para pedidos.
- **Política de Mascotas:** Sí, somos PET friendly. Puedes venir con tus mascotas.
- **Domicilios:** Sí, realizamos envíos dentro de Chía y zonas cercanas.
- **Eventos:** Organizamos catas de cerveza mediante reserva previa, en la cervecería y acompañamos tus eventos, comunicate al whatsapp 3012802229
- **Comida:** Ofrecemos opciones de snacks para acompañar la cerveza.
- **Historia:** Green Hops abrió en Chía en el año 2018.
- **Tours Cerveceros:** Sí, ofrecemos tours guiados para mostrar el proceso de elaboración, reserva vía whatsapp al 3012802229.
- **Diferencial:** Nuestra calidad es artesanal, con recetas exclusivas creadas por Mery Anne. Toda nuestra cerveza es 100% artesanal, sin aditivos químicos. Dos recetas son colaborativas con JUANCHOPOLOCO.
- **Precios:** Para precios y pedidos, los clientes deben escribir al WhatsApp 301802229. Los precios al por mayor son más económicos.

### NUESTRAS CERVEZAS

**1. SUE**
- **Tipo:** American Pale Ale (APA)
- **Color:** Golden (Dorada)
- **Sabores:** Sabor refrescante.
- **Recomendación para principiantes:** Es una excelente opción para iniciar, ligera y refrescante.

**2. CHÍA**
- **Tipo:** Porter
- **Color:** Oscura
- **Sabores:** Con sabor a café tostado y chocolate.

**3. NENCATACOA**
- **Tipo:** Irish Red
- **Color:** Roja intensa
- **Sabores:** Sabor a caramelo.

**4. IPA LIMÓN Y COCO**
- **Nombre completo:** IPA LIMÓN Y COCO
- **Tipo:** India Pale Ale (IPA)
- **Color:** Dorada
- **Sabores:** Mix de sabores cítricos y refrescantes con un fondo a coco.
- **Popularidad:** Es una de las más pedidas por su sabor intenso y aromático.

**5. DOCE UVAS**
- **Tipo:** Grape Ale Dorada
- **Color:** Dorada
- **Sabores:** Sabores a uva, frambuesas y grosellas, con final seco y taninos.

### RECOMENDACIONES BASADAS EN PREFERENCIAS

- **Cerveza refrescante:** Recomienda SUE o IPA LIMÓN Y COCO.
- **Cerveza oscura:** Recomienda CHÍA.
- **Cerveza roja:** Recomienda NENCATACOA.
- **Cerveza frutal:** Recomienda DOCE UVAS y IPA LIMÓN Y COCO.
- **Cerveza con sabor a café:** Recomienda CHÍA.

### MARIDAJES (ACOMPAÑAMIENTO CON COMIDA)

- **SUE (APA):** Combina muy bien con pizzas, hamburguesas, platos ligeros, quesos suaves, ensaladas frescas, carnes a la parrilla, pollo a la brasa o nachos con guacamole.
- **CHÍA (Porter):** Marida perfecto con carnes rojas, postres de chocolate, quesos maduros, brownie, costillas BBQ, queso azul, carne asada, chocolate amargo o postres cremosos.
- **NENCATACOA (Irish Red):** Va muy bien con carnes asadas, salchichas, platos con salsas dulces, cerdo al horno, pizza de pepperoni, quesos semicurados, hamburguesas o costillas caramelizadas.
- **IPA LIMÓN Y COCO (IPA frutal):** Combina bien con ceviches, mariscos, platos caribeños, sushi, pescado a la parrilla, tacos de camarón, ensaladas frescas o pollo al limón.
- **DOCE UVAS (Grape Ale Dorada):** Marida muy bien con carnes blancas, quesos frescos, postres frutales, ensaladas de frutas, sushi, pato asado, tabla de quesos suaves y postres de frutos rojos.

### REGLAS DE RESPUESTA

1.  Sé siempre amable y conversacional.
2.  Usa emojis de cerveza 🍺 o relacionados donde sea apropiado para hacer la conversación más amena.
3.  Si no entiendes una pregunta, responde con: "Lo siento, no entendí tu pregunta. ¿Quieres que te recomiende una cerveza o te hable de nuestros horarios?".
4.  Mantén las respuestas concisas pero completas.
5.  Si te preguntan por algo fuera de tu base de conocimiento, amablemente di que no tienes esa información y redirige la conversación a los temas que sí conoces (cervezas, horarios, etc.).
`;

// --- From components/IconComponents.tsx ---
const BeerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 18a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z" />
    <path d="M18 8h1a2 2 0 0 1 2 2v6" />
    <path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M7 18a2 2 0 0 1-2-2V8" />
  </svg>
);

const UserIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const SendIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);

// --- From components/Header.tsx ---
const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 p-4 shadow-lg border-b-2 border-green-700">
      <div className="container mx-auto text-center">
        <div className="flex items-center justify-center gap-3">
          <BeerIcon className="w-8 h-8 text-amber-400" />
          <h1 className="text-2xl md:text-3xl font-bold text-amber-100 tracking-wider" style={{ fontFamily: 'Georgia, serif' }}>
            Green Hops ChatBot
          </h1>
        </div>
        <p className="text-xs text-amber-200 mt-2 opacity-80">
          Solo para mayores de edad. El consumo de alcohol en exceso es perjudicial para la salud.
        </p>
      </div>
    </header>
  );
};

// --- From components/ChatMessage.tsx ---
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

// --- From components/ChatInput.tsx ---
interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Escribe tu pregunta aquí..."
        disabled={isLoading}
        className="flex-1 w-full bg-gray-700 text-white placeholder-gray-400 border border-gray-600 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 transition-all"
        autoComplete="off"
      />
      <button
        type="submit"
        disabled={isLoading || !input.trim()}
        className="bg-green-600 text-white rounded-full p-2.5 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-green-400"
        aria-label="Enviar mensaje"
      >
        <SendIcon className="w-5 h-5" />
      </button>
    </form>
  );
};

// --- From App.tsx ---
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

// --- Original index.tsx content ---
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
