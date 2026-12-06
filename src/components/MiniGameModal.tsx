import React, { useEffect, useRef, useState } from 'react';
import { MiniGameType } from '../types/game';

interface MiniGameModalProps {
  type: MiniGameType;
  onComplete: (won: boolean) => void;
}

function pickRandomHazards(): number[] {
  const indices = Array.from({ length: 16 }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, 4);
}

interface DmvQuestion {
  q: string;
  options: string[];
  answerIdx: number;
}

const DMV_POOL: DmvQuestion[] = [
  {
    q: 'What does a solid yellow traffic light mean?',
    options: ['Speed up to beat the red', 'Prepare to stop safely before the intersection', 'Proceed without checking cross traffic', 'Honk twice and turn left'],
    answerIdx: 1,
  },
  {
    q: 'When approaching a school bus with flashing red lights, you must:',
    options: ['Pass slowly at 15 mph', 'Stop until the red lights stop flashing', 'Flash your headlights and pass', 'Only stop if children are visible'],
    answerIdx: 1,
  },
  {
    q: 'What should you do when an emergency vehicle approaches with sirens on?',
    options: ['Maintain speed in the left lane', 'Pull over to the right edge and stop', 'Follow closely behind it', 'Brake abruptly in the middle of the road'],
    answerIdx: 1,
  },
  {
    q: 'A broken white line between lanes means:',
    options: ['No passing allowed', 'You may change lanes when safe', 'Bus-only lane ahead', 'Pedestrian crossing'],
    answerIdx: 1,
  },
  {
    q: 'At a four-way stop where two vehicles arrive at the exact same time:',
    options: ['The larger vehicle goes first', 'The vehicle on the right has the right-of-way', 'The vehicle turning left goes first', 'Both proceed slowly together'],
    answerIdx: 1,
  },
];

function pickDmvQuestions(): DmvQuestion[] {
  const copy = [...DMV_POOL];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 3);
}

interface Card {
  rank: string;
  suit: string;
  val: number;
}

function buildDeck(): Card[] {
  const suits = ['♠', '♥', '♦', '♣'];
  const ranks: [string, number][] = [
    ['A', 11], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7],
    ['8', 8], ['9', 9], ['10', 10], ['J', 10], ['Q', 10], ['K', 10],
  ];
  const deck: Card[] = [];
  for (const suit of suits) {
    for (const [rank, val] of ranks) {
      deck.push({ rank, suit, val });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function scoreHand(hand: Card[]): number {
  let total = hand.reduce((s, c) => s + c.val, 0);
  let aces = hand.filter((c) => c.rank === 'A').length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

const HORSES = [
  { id: 0, name: 'Midnight Rocket', odds: '3:1', color: 'bg-indigo-500' },
  { id: 1, name: 'Golden Biscuit', odds: '4:1', color: 'bg-amber-500' },
  { id: 2, name: 'Velvet Thunder', odds: '4:1', color: 'bg-rose-500' },
  { id: 3, name: 'Chrono Dash', odds: '5:1', color: 'bg-emerald-500' },
];

export const MiniGameModal: React.FC<MiniGameModalProps> = ({ type, onComplete }) => {
  const [cursorPos, setCursorPos] = useState(12);
  const [locksCracked, setLocksCracked] = useState(0);
  const directionRef = useRef(1);
  const completedRef = useRef(false);

  const [clearedTiles, setClearedTiles] = useState<number[]>([]);
  const [hazards] = useState<number[]>(pickRandomHazards);

  // DMV State
  const [dmvQuestions] = useState<DmvQuestion[]>(pickDmvQuestions);
  const [dmvStep, setDmvStep] = useState(0);
  const [dmvCorrect, setDmvCorrect] = useState(0);

  // Blackjack State
  const [bjDeck, setBjDeck] = useState<Card[]>(() => buildDeck());
  const [playerHand, setPlayerHand] = useState<Card[]>(() => bjDeck.slice(0, 2));
  const [dealerHand, setDealerHand] = useState<Card[]>(() => bjDeck.slice(2, 4));
  const [bjOffset, setBjOffset] = useState(4);
  const [bjRevealed, setBjRevealed] = useState(false);
  const [bjResultText, setBjResultText] = useState<string | null>(null);

  // Horse Racing State
  const [selectedHorse, setSelectedHorse] = useState<number | null>(null);
  const [horseProgress, setHorseProgress] = useState<number[]>([0, 0, 0, 0]);
  const [raceWinner, setRaceWinner] = useState<number | null>(null);

  const finish = (won: boolean) => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete(won);
  };

  useEffect(() => {
    if (type !== 'bank_heist' && type !== 'apex_racing') return;
    const id = window.setInterval(() => {
      setCursorPos((pos) => {
        const next = pos + directionRef.current * 4;
        if (next >= 96) {
          directionRef.current = -1;
          return 96;
        }
        if (next <= 4) {
          directionRef.current = 1;
          return 4;
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(id);
  }, [type]);

  useEffect(() => {
    if (type !== 'horse_racing' || selectedHorse === null || raceWinner !== null) return;
    const id = window.setInterval(() => {
      setHorseProgress((prev) => {
        const next = prev.map((p) => Math.min(100, p + 4 + Math.random() * 11));
        const winnerIdx = next.findIndex((p) => p >= 100);
        if (winnerIdx !== -1) {
          setRaceWinner(winnerIdx);
          window.clearInterval(id);
        }
        return next;
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [type, selectedHorse, raceWinner]);

  const handleTimingStrike = () => {
    if (completedRef.current) return;
    const inTarget = cursorPos >= 40 && cursorPos <= 62;
    if (inTarget) {
      if (locksCracked + 1 >= 2) {
        finish(true);
      } else {
        setLocksCracked((c) => c + 1);
      }
    } else {
      finish(false);
    }
  };

  const handleTilePick = (idx: number) => {
    if (completedRef.current || clearedTiles.includes(idx)) return;
    if (hazards.includes(idx)) {
      finish(false);
      return;
    }
    const next = [...clearedTiles, idx];
    setClearedTiles(next);
    if (next.length >= 5) {
      finish(true);
    }
  };

  const handleDmvAnswer = (optIdx: number) => {
    if (completedRef.current) return;
    const isCorrect = optIdx === dmvQuestions[dmvStep].answerIdx;
    const nextCorrect = dmvCorrect + (isCorrect ? 1 : 0);
    if (dmvStep + 1 >= dmvQuestions.length) {
      finish(nextCorrect >= 2);
    } else {
      setDmvCorrect(nextCorrect);
      setDmvStep(dmvStep + 1);
    }
  };

  const handleBjHit = () => {
    if (bjRevealed || completedRef.current) return;
    const nextCard = bjDeck[bjOffset];
    const nextHand = [...playerHand, nextCard];
    setPlayerHand(nextHand);
    setBjOffset(bjOffset + 1);
    if (scoreHand(nextHand) > 21) {
      setBjRevealed(true);
      setBjResultText('Bust! You went over 21.');
    }
  };

  const handleBjStand = () => {
    if (bjRevealed || completedRef.current) return;
    let dHand = [...dealerHand];
    let idx = bjOffset;
    while (scoreHand(dHand) < 17 && idx < bjDeck.length) {
      dHand.push(bjDeck[idx]);
      idx += 1;
    }
    setDealerHand(dHand);
    setBjOffset(idx);
    setBjRevealed(true);
    const pScore = scoreHand(playerHand);
    const dScore = scoreHand(dHand);
    if (dScore > 21 || pScore > dScore) {
      setBjResultText(`You win! (${pScore} vs ${dScore})`);
    } else {
      setBjResultText(`Dealer wins (${dScore} vs ${pScore}).`);
    }
  };

  const titleMap: Record<MiniGameType, string> = {
    prison_escape: 'Prison Perimeter Escape',
    bank_heist: 'Armored Vault Timing Lock',
    tactical_sweep: 'Tactical Minefield Sweep',
    apex_racing: 'Grand Prix Apex Timing',
    dmv_test: "DMV Driver's License Exam",
    blackjack: 'Casino Blackjack ($250)',
    horse_racing: 'Thoroughbred Horse Race ($500)',
  };

  const pScore = scoreHand(playerHand);
  const dScore = scoreHand(dealerHand);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="minigame-title"
    >
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 space-y-5 shadow-xl">
        <div>
          <h2 id="minigame-title" className="text-lg font-bold">{titleMap[type]}</h2>
          {type === 'dmv_test' && (
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Question {dmvStep + 1} of {dmvQuestions.length} · Score 2/3 or higher to earn your license.
            </p>
          )}
          {type === 'blackjack' && (
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Get closer to 21 than the dealer without busting.
            </p>
          )}
          {type === 'horse_racing' && (
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Pick a horse to wager $500 (pays $2,000 on win).
            </p>
          )}
          {(type === 'bank_heist' || type === 'apex_racing') && (
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Tap Strike when the marker enters the green target zone ({locksCracked}/2 locked).
            </p>
          )}
          {(type === 'prison_escape' || type === 'tactical_sweep') && (
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Clear 5 safe sectors ({clearedTiles.length}/5) without hitting a guard/mine!
            </p>
          )}
        </div>

        {type === 'dmv_test' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold leading-snug">{dmvQuestions[dmvStep].q}</p>
            <div className="space-y-2">
              {dmvQuestions[dmvStep].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleDmvAnswer(idx)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {type === 'blackjack' && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                <span>Dealer</span>
                <span className="font-mono-tabular">{bjRevealed ? dScore : `${dealerHand[0].val} + ?`}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {dealerHand.map((c, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-mono-tabular font-bold"
                  >
                    {!bjRevealed && idx === 1 ? '??' : `${c.rank}${c.suit}`}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                <span>Your Hand</span>
                <span className="font-mono-tabular">{pScore}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {playerHand.map((c, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-mono-tabular font-bold"
                  >
                    {c.rank}{c.suit}
                  </span>
                ))}
              </div>
            </div>

            {bjResultText ? (
              <div className="space-y-3">
                <p className="text-sm font-bold text-center">{bjResultText}</p>
                <button
                  type="button"
                  onClick={() => finish(pScore <= 21 && (dScore > 21 || pScore > dScore))}
                  className="w-full py-3 rounded-xl font-bold text-sm bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                >
                  Collect / Continue
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleBjHit}
                  className="flex-1 py-3 rounded-xl font-bold text-sm bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                >
                  Hit
                </button>
                <button
                  type="button"
                  onClick={handleBjStand}
                  className="flex-1 py-3 rounded-xl font-bold text-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  Stand
                </button>
              </div>
            )}
          </div>
        )}

        {type === 'horse_racing' && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {HORSES.map((h) => (
                <div key={h.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">
                      {h.name} {selectedHorse === h.id ? '★ (Your Pick)' : ''}
                    </span>
                    <span className="font-mono-tabular text-[var(--text-muted)]">{h.odds}</span>
                  </div>
                  <div className="h-4 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${h.color}`}
                      style={{ width: `${Math.round(horseProgress[h.id])}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {selectedHorse === null ? (
              <div className="grid grid-cols-2 gap-2">
                {HORSES.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedHorse(h.id)}
                    className="px-3 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-fg)] text-xs font-bold cursor-pointer"
                  >
                    Bet {h.name}
                  </button>
                ))}
              </div>
            ) : raceWinner !== null ? (
              <div className="space-y-3">
                <p className="text-sm font-bold text-center">
                  {raceWinner === selectedHorse
                    ? `${HORSES[raceWinner].name} won! You cashed the ticket!`
                    : `${HORSES[raceWinner].name} took 1st place.`}
                </p>
                <button
                  type="button"
                  onClick={() => finish(raceWinner === selectedHorse)}
                  className="w-full py-3 rounded-xl font-bold text-sm bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
                >
                  Continue
                </button>
              </div>
            ) : (
              <p className="text-xs text-center font-semibold text-[var(--text-muted)]">Horses are running...</p>
            )}
          </div>
        )}

        {(type === 'bank_heist' || type === 'apex_racing') && (
          <div className="space-y-4">
            <div className="relative h-8 w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/35 border-x-2 border-emerald-500"
                style={{ left: '40%', width: '22%' }}
              />
              <div
                className="absolute top-1 bottom-1 w-2.5 rounded-full bg-[var(--accent-primary)]"
                style={{ left: `calc(${cursorPos}% - 5px)` }}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleTimingStrike}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] cursor-pointer"
              >
                Strike Target
              </button>
              <button
                type="button"
                onClick={() => finish(false)}
                className="px-4 py-3 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] cursor-pointer"
              >
                Abort
              </button>
            </div>
          </div>
        )}

        {(type === 'prison_escape' || type === 'tactical_sweep') && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 16 }).map((_, idx) => {
                const cleared = clearedTiles.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTilePick(idx)}
                    className={`min-h-[48px] rounded-xl border text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                      cleared
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {cleared ? 'SAFE' : `S${idx + 1}`}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => finish(false)}
              className="w-full py-2.5 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] cursor-pointer"
            >
              Stand Down
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
