import React from 'react';
import { BlockType } from '../types';
import { TEXTURE_URLS, INVENTORY_BLOCKS } from '../constants';

interface InventoryBarProps {
  selectedBlock: BlockType;
  onSelect: (block: BlockType) => void;
}

const InventoryBar: React.FC<InventoryBarProps> = ({ selectedBlock, onSelect }) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-gray-900/80 p-2 rounded-lg border-2 border-gray-500 flex gap-2 overflow-x-auto max-w-[90vw]">
      {INVENTORY_BLOCKS.map((block) => (
        <button
          key={block}
          onClick={() => onSelect(block)}
          className={`relative w-12 h-12 border-4 transition-transform hover:scale-110 ${
            selectedBlock === block ? 'border-white scale-110' : 'border-gray-600'
          }`}
        >
          <img 
            src={TEXTURE_URLS[block]} 
            alt="block" 
            className="w-full h-full object-cover rendering-pixelated"
          />
        </button>
      ))}
    </div>
  );
};

export default InventoryBar;