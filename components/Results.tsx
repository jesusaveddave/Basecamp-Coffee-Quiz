'use client';

import { useState, useEffect } from 'react';
import type { Personality, PersonalityData } from './Quiz';

interface ResultsProps {
  answers: Personality[];
  personalities: Record<Personality, PersonalityData>;
  drinksMenu: Record<Personality, string[]>;
  onReset: () => void;
}

// All 6 possible blend combinations
type BlendKey = string; // e.g. "bold+artisan"

interface BlendData {
  name: string;
  tagline: string;
}

function makeBlendKey(a: Personality, b: Personality): BlendKey {
  return [a, b].sort().join('+');
}

const blends: Record<BlendKey, BlendData> = {
  'bold+sweet': {
    name: 'The Intense Indulger',
    tagline: "You push hard and reward harder. You know exactly when to go dark and when to go decadent — and you never apologize for either.",
  },
  'bold+health': {
    name: 'The Driven Optimist',
    tagline: "You chase intensity and take care of yourself doing it. High performance, clean fuel, no excuses.",
  },
  'bold+artisan': {
    name: 'The Demanding Connoisseur',
    tagline: "You want the best and you want it strong. No compromises, no shortcuts, no apologies.",
  },
  'sweet+health': {
    name: 'The Conscious Treat',
    tagline: "You believe wellness and indulgence aren't opposites. Life's too short to choose — you made room for both.",
  },
  'artisan+sweet': {
    name: 'The Refined Romantic',
    tagline: "You have exquisite taste AND a serious sweet tooth. The finer things, with extra syrup.",
  },
  'artisan+health': {
    name: 'The Thoughtful Purist',
    tagline: "You're careful about what goes in your body and obsessive about how it's made. The ultimate quality drinker.",
  },
};

export default function Results({ answers, personalities, drinksMenu, onReset }: ResultsProps) {
  // Tally scores
  const counts: Record<Personality, number> = { bold: 0, sweet: 0, health: 0, artisan: 0 };
  answers.forEach((a) => { counts[a]++; });

  const total = answers.length;

  // Build sorted results
  const results = (Object.keys(counts) as Personality[])
    .map((key) => ({
      key,
      ...personalities[key],
      count: counts[key],
      percentage: Math.round((counts[key] / total) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage);

  // Detect tie at the top
  const topScore = results[0].percentage;
  const tiedResults = results.filter((r) => r.percentage === topScore);
  const isTie = tiedResults.length >= 2;
  const blend = isTie ? blends[makeBlendKey(tiedResults[0].key, tiedResults[1].key)] : null;

  // Pick a random drink for each personality after mount (avoids hydration mismatch)
  const [drinkPicks, setDrinkPicks] = useState<Record<Personality, string> | null>(null);

  useEffect(() => {
    const picks = {} as Record<Personality, string>;
    (Object.keys(drinksMenu) as Personality[]).forEach((key) => {
      const drinks = drinksMenu[key];
      picks[key] = drinks[Math.floor(Math.random() * drinks.length)];
    });
    setDrinkPicks(picks);
  }, [drinksMenu]);

  const top = results[0];

  return (
    <div className="min-h-screen bg-[#0F0D0B] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <span className="text-xl">☕</span>
          <span className="text-[#F5EFE6] font-bold text-base tracking-wide">Basecamp Coffee</span>
        </div>

        {isTie && blend ? (
          /* ── BLEND RESULT ── */
          <>
            {/* Blend badge */}
            <div className="rounded-2xl p-8 mb-4 border border-[#D4A853] bg-[#D4A853]/5">
              <p className="text-xs font-bold uppercase tracking-widest mb-3 text-[#D4A853]">
                Rare Blend · {tiedResults[0].name} × {tiedResults[1].name}
              </p>
              <h1 className="text-[#F5EFE6] text-4xl font-bold mb-2">{blend.name}</h1>
              <p className="text-[#9E8E82] text-base mb-6">{blend.tagline}</p>

              {/* Two drink recommendations */}
              <div className="flex flex-col gap-3">
                {tiedResults.slice(0, 2).map((r) => (
                  <div
                    key={r.key}
                    className="flex items-center gap-3 rounded-xl px-5 py-3"
                    style={{ backgroundColor: `${r.color}15`, border: `1px solid ${r.color}30` }}
                  >
                    <span className="text-xl">☕</span>
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-0.5" style={{ color: r.color }}>
                        {r.name}
                      </p>
                      <p className="text-white font-bold text-sm">
                        {drinkPicks ? drinkPicks[r.key] : '...'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* ── SINGLE WINNER RESULT ── */
          <div
            className="rounded-2xl p-8 mb-4 border"
            style={{ borderColor: top.color, backgroundColor: `${top.color}10` }}
          >
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: top.color }}>
              You Are A
            </p>
            <h1 className="text-[#F5EFE6] text-4xl font-bold mb-2">{top.name}</h1>
            <p className="text-[#9E8E82] text-base mb-6">{top.tagline}</p>
            <div
              className="inline-flex items-center gap-3 rounded-xl px-5 py-3"
              style={{ backgroundColor: `${top.color}20`, border: `1px solid ${top.color}40` }}
            >
              <span className="text-2xl">☕</span>
              <div>
                <p className="text-xs text-[#7A6E64] uppercase tracking-wider mb-0.5">Today&apos;s recommendation</p>
                <p className="text-[#F5EFE6] font-bold text-base">
                  {drinkPicks ? drinkPicks[top.key] : '...'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* All results breakdown */}
        <div className="bg-[#1A1612] border border-[#2E2820] rounded-2xl p-6 mb-4">
          <p className="text-[#7A6E64] text-xs font-bold uppercase tracking-widest mb-5">Your Full Breakdown</p>
          <div className="space-y-4">
            {results.map((r, i) => {
              const isTopTied = isTie && r.percentage === topScore;
              return (
                <div key={r.key}>
                  <div className="flex justify-between items-center mb-1.5">
                    <div>
                      <span className="text-[#F5EFE6] text-sm font-semibold">{r.name}</span>
                      {drinkPicks && (
                        <span className="text-[#7A6E64] text-xs ml-2">· {drinkPicks[r.key]}</span>
                      )}
                    </div>
                    <span
                      className="text-sm font-bold"
                      style={{ color: (i === 0 || isTopTied) ? r.color : '#555' }}
                    >
                      {r.percentage}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#2E2820] rounded-full">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${r.percentage}%`,
                        backgroundColor: (i === 0 || isTopTied) ? r.color : '#3A3028',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reset button */}
        <button
          onClick={onReset}
          className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest bg-[#2A2218] text-[#7A6E64] hover:bg-[#D4A853] hover:text-[#1A1612] transition-all"
        >
          Take the Quiz Again
        </button>
      </div>
    </div>
  );
}
