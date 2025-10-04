
import React from 'react';
import { BeerIcon } from './IconComponents';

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

export default Header;
