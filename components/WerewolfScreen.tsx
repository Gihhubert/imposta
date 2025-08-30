import React, { useState } from 'react';
import { Button } from './Button';
import { Card } from './Card';
import { GameData } from '../types';
import { ThemeClasses } from '../constants';

interface WerewolfScreenProps {
    gameData: GameData;
    onWerewolfAction: (action: string, payload: any) => void;
    t: (key: any, ...args: any[]) => string;
    theme: ThemeClasses;
}

export const WerewolfScreen: React.FC<WerewolfScreenProps> = ({ gameData, onWerewolfAction, t, theme }) => {
    const { players, phase, narrative, electionCandidates } = gameData;
    const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
    
    // State for turn-based voting
    const [voterIndex, setVoterIndex] = useState(0);
    const [votes, setVotes] = useState<{ [playerId: string]: string }>({});
    const [selectedVote, setSelectedVote] = useState<string | null>(null);
    const [isVoting, setIsVoting] = useState(true);

    const handleToggleCandidate = (playerId: string) => {
        setSelectedCandidates(prev => 
            prev.includes(playerId)
                ? prev.filter(id => id !== playerId)
                : [...prev, playerId]
        );
    };

    const renderNightPhase = () => {
        return (
             <div className="mt-8 text-center">
                <Button 
                    onClick={() => onWerewolfAction('process_night', {})}
                    theme={theme}
                    className="w-auto px-8"
                >
                    {t('acknowledge')}
                </Button>
            </div>
        )
    };
    
    const renderDayResults = () => {
         return (
             <div className="mt-8 text-center">
                <Button 
                    onClick={() => onWerewolfAction('process_night', {})} // Simulates night ending
                    theme={theme}
                    className="w-auto px-8"
                >
                    {t('acknowledge')}
                </Button>
            </div>
        )
    }

    const renderMayorNomination = () => {
        return (
            <div className="w-full max-w-2xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {players.map(player => (
                        <button
                            key={player.id}
                            onClick={() => handleToggleCandidate(player.id)}
                            className={`p-4 rounded-lg text-center font-semibold transition-all duration-200 h-24 flex items-center justify-center text-white ${
                                selectedCandidates.includes(player.id)
                                    ? `${theme.bg} ring-2 ${theme.border} scale-105`
                                    : 'bg-gray-700 hover:bg-gray-600'
                            }`}
                        >
                            {player.name}
                        </button>
                    ))}
                </div>
                 <div className="mt-8 text-center">
                    <Button 
                        onClick={() => onWerewolfAction('start_mayor_vote', { candidates: selectedCandidates })}
                        disabled={selectedCandidates.length < 2}
                        theme={theme}
                        className="w-auto px-8"
                    >
                        {t('startMayorVote')}
                    </Button>
                </div>
            </div>
        );
    };
    
    const renderMayorVoting = () => {
        const candidates = players.filter(p => electionCandidates?.includes(p.id));
        const currentPlayer = players[voterIndex];
        const isLastVoter = voterIndex === players.length - 1;

        const handleVote = () => {
            if (!selectedVote) return;
    
            const newVotes = { ...votes, [currentPlayer.id]: selectedVote };
            setVotes(newVotes);
            setSelectedVote(null);
            
            if (isLastVoter) {
                onWerewolfAction('submit_mayor_votes', { votes: newVotes });
            } else {
                setIsVoting(false); // Move to "pass device" screen
            }
        };

        const handleNextVoter = () => {
            setVoterIndex(voterIndex + 1);
            setIsVoting(true);
        }

        if (!isVoting) {
            return (
                 <div className="flex flex-col items-center justify-center text-center min-h-[200px] animate-fade-in">
                     <Card className="w-full max-w-md text-center p-8">
                         <h2 className="text-2xl font-bold text-white mb-2">{t('passToNextPlayer')}</h2>
                         <p className="text-gray-400 mt-0 mb-8">{t('nextPlayerIs', players[voterIndex + 1].name)}</p>
                     </Card>
                     <div className="w-full max-w-xs mt-8">
                         <Button onClick={handleNextVoter} theme={theme}>{t('imReady')}</Button>
                     </div>
                 </div>
            )
        }

        return (
             <div className="w-full max-w-md mx-auto text-center animate-fade-in">
                <p className="text-xl text-white mb-4">{t('itsYourTurn', currentPlayer.name)}</p>
                <div className="space-y-3">
                    {candidates.map(candidate => (
                         <button 
                            key={candidate.id} 
                            onClick={() => setSelectedVote(candidate.id)}
                            className={`p-4 rounded-lg text-center font-semibold transition-all duration-200 w-full text-lg ${selectedVote === candidate.id ? `${theme.bg} text-white ring-2 ${theme.border} scale-105` : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
                        >
                            {candidate.name}
                        </button>
                    ))}
                </div>
                 <div className="mt-8">
                     <Button onClick={handleVote} disabled={!selectedVote} theme={theme} className="w-auto px-8">
                        {isLastVoter ? t('confirmMayorVote') : t('confirmVoteAndContinue')}
                    </Button>
                 </div>
            </div>
        )
    };

     const renderDiscussion = () => {
        return (
            <div className="mt-8 text-center">
                <Button 
                    onClick={() => { /* TODO: Trigger lynch vote */ }}
                    theme={theme}
                    className="w-auto px-8"
                >
                    {t('startVoting')}
                </Button>
            </div>
        );
    };
    
    const renderContent = () => {
        switch (phase) {
            case 'night_werewolves':
            case 'night_seer':
            case 'night_witch':
                return renderNightPhase();
            case 'day_results':
                return renderDayResults();
            case 'mayor_nomination':
                return renderMayorNomination();
            case 'mayor_voting':
                return renderMayorVoting();
            case 'day_discussion':
                 return renderDiscussion();
            default:
                return <p>Unknown phase: {phase}</p>;
        }
    };

    return (
        <div className="text-center animate-fade-in flex flex-col items-center space-y-6">
            <h2 className={`text-3xl font-bold ${theme.text}`}>{t('werewolfGame')}</h2>
            <Card className="bg-gray-800 border-gray-700 w-full max-w-3xl">
                <p className="text-lg text-gray-300 italic leading-relaxed">{narrative}</p>
            </Card>
            <div className="w-full">
                {renderContent()}
            </div>
        </div>
    );
};