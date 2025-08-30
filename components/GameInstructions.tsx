import React, { useState } from 'react';
import { GameType } from '../types';

interface GameInstructionsProps {
    gameType: GameType;
    t: (key: any, ...args: any[]) => string;
}

export const GameInstructions: React.FC<GameInstructionsProps> = ({ gameType, t }) => {
    const [isOpen, setIsOpen] = useState(false);

    const instructionKey = `instructions_${gameType}`;
    const instructions = t(instructionKey);
    
    // Fallback in case a game has no instructions defined yet
    if (!instructions || instructions === instructionKey) {
        return null;
    }

    const titleKey = `${gameType}Play`;
    // Fallback for game title if not found (e.g. for "imposter" the key is "imposterPlay")
    const gameTitle = t(titleKey) === titleKey ? t(`${gameType}Game`) : t(titleKey);

    // Replace markdown-like bolding with actual <strong> tags for proper rendering
    const formatText = (text: string) => {
        return text.split('\n\n').map((paragraph, pIndex) => {
            const parts = paragraph.split(/(\*\*.*?\*\*)/g).filter(part => part);
            return (
                <p key={pIndex}>
                    {parts.map((part, partIndex) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={partIndex}>{part.slice(2, -2)}</strong>;
                        }
                        return part;
                    })}
                </p>
            );
        });
    };

    return (
        <div className="bg-gray-800/50 rounded-lg border border-gray-700 mb-6 transition-all duration-300">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 text-left"
                aria-expanded={isOpen}
                aria-controls={`instructions-${gameType}`}
            >
                <h3 className="text-lg font-semibold text-gray-200">{t('howToPlay', gameTitle)}</h3>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-6 w-6 text-gray-400 transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div 
                    id={`instructions-${gameType}`}
                    className="px-4 pb-4 text-gray-300 space-y-3 prose-sm max-w-none animate-fade-in"
                >
                    {formatText(instructions)}
                </div>
            )}
        </div>
    );
};