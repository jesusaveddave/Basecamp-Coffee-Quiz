'use client';

import { useState, useEffect } from 'react';
import Results from './Results';

export type Personality = 'bold' | 'sweet' | 'health' | 'artisan';

export interface PersonalityData {
  name: string;
  tagline: string;
  color: string;
}

export const personalities: Record<Personality, PersonalityData> = {
  bold: {
    name: 'Bold Adventurer',
    tagline: 'You live for intensity',
    color: '#C2441B',
  },
  sweet: {
    name: 'Sweet Enthusiast',
    tagline: "Life's too short for bitter",
    color: '#D4A853',
  },
  health: {
    name: 'Health Nut',
    tagline: 'Wellness in every sip',
    color: '#6B8F5E',
  },
  artisan: {
    name: 'Artisan Connoisseur',
    tagline: 'You ask the questions nobody else thinks to ask',
    color: '#C8A97A',
  },
};

// Full Basecamp Coffee drinks menu, categorized by personality
export const drinksMenu: Record<Personality, string[]> = {
  bold: [
    'Double Espresso',
    'Ristretto',
    'Americano',
    'Nitro Cold Brew',
    'Cold Brew (straight)',
    'Red Eye',
  ],
  sweet: [
    'Caramel Latte',
    'Mocha',
    'Vanilla Latte',
    'White Chocolate Mocha',
    'Caramel Macchiato',
    'Honey Oat Milk Latte',
    'Cinnamon Dolce Latte',
  ],
  health: [
    'Oat Milk Americano',
    'Matcha Latte',
    'Oat Milk Latte',
    'Cold Brew with Oat Milk',
    'Almond Milk Cappuccino',
    'Turmeric Latte',
    'Iced Green Tea Latte',
  ],
  artisan: [
    'Pour-Over, Single Origin',
    'Cortado',
    'Flat White',
    'Macchiato',
    'Aeropress',
    'Chemex',
    'Siphon Brew',
  ],
};

interface Answer {
  emoji: string;
  text: string;
  personality: Personality;
}

interface Question {
  question: string;
  answers: Answer[];
}

const questions: Question[] = [
  {
    question: "It's Saturday morning. What's your ideal vibe?",
    answers: [
      { emoji: '🏔️', text: 'Hiking at sunrise, fully unplugged', personality: 'bold' },
      { emoji: '🛋️', text: 'Slow morning, tea, nowhere to be', personality: 'sweet' },
      { emoji: '🏃', text: 'Early gym session, then a green smoothie', personality: 'health' },
      { emoji: '☕', text: 'Farmers market, finding a new single-origin roast', personality: 'artisan' },
    ],
  },
  {
    question: 'Which TV show would you binge?',
    answers: [
      { emoji: '🎬', text: 'The Bear — intense, high-stakes, chef drama', personality: 'bold' },
      { emoji: '🌸', text: "Schitt's Creek — warm, funny, feel-good", personality: 'sweet' },
      { emoji: '💪', text: 'Somebody Somewhere — honest, real, grounded', personality: 'health' },
      { emoji: '🎭', text: "Chef's Table — beautiful, obsessive, artistic", personality: 'artisan' },
    ],
  },
  {
    question: 'Your friend describes you in one word. Which fits best?',
    answers: [
      { emoji: '⚡', text: 'Intense', personality: 'bold' },
      { emoji: '🌟', text: 'Bubbly', personality: 'sweet' },
      { emoji: '🌱', text: 'Grounded', personality: 'health' },
      { emoji: '🔍', text: 'Particular', personality: 'artisan' },
    ],
  },
  {
    question: 'How do you order at a restaurant?',
    answers: [
      { emoji: '🗺️', text: 'Whatever sounds most adventurous on the menu', personality: 'bold' },
      { emoji: '🧁', text: 'The thing with the most toppings/sauces', personality: 'sweet' },
      { emoji: '🥗', text: "Whatever's fresh, seasonal, or local", personality: 'health' },
      { emoji: '📖', text: "I've already researched the menu and know exactly what I want", personality: 'artisan' },
    ],
  },
  {
    question: "You're stranded on a desert island. You bring:",
    answers: [
      { emoji: '🔥', text: "A flint and steel — you'll figure out the rest", personality: 'bold' },
      { emoji: '🍫', text: 'An unlimited supply of chocolate', personality: 'sweet' },
      { emoji: '🎒', text: 'A survival kit you packed yourself', personality: 'health' },
      { emoji: '📚', text: 'Every coffee brewing guide ever written', personality: 'artisan' },
    ],
  },
];

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(Personality | null)[]>(Array(5).fill(null));
  const [showResults, setShowResults] = useState(false);

  // Shuffle each question's answers after mount (avoids hydration mismatch)
  const [shuffledQuestions, setShuffledQuestions] = useState(questions);

  useEffect(() => {
    setShuffledQuestions(questions.map((q) => ({ ...q, answers: shuffle(q.answers) })));
  }, []);

  const selected = selectedAnswers[currentQuestion];
  const isLast = currentQuestion === questions.length - 1;

  function selectAnswer(personality: Personality) {
    const updated = [...selectedAnswers];
    updated[currentQuestion] = personality;
    setSelectedAnswers(updated);
  }

  function handleNext() {
    if (!selected) return;
    if (isLast) {
      setShowResults(true);
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  }

  function handleReset() {
    setCurrentQuestion(0);
    setSelectedAnswers(Array(5).fill(null));
    setShowResults(false);
  }

  if (showResults) {
    return (
      <Results
        answers={selectedAnswers as Personality[]}
        personalities={personalities}
        drinksMenu={drinksMenu}
        onReset={handleReset}
      />
    );
  }

  const q = shuffledQuestions[currentQuestion];
  const progress = (currentQuestion / questions.length) * 100;

  return (
    <div className="min-h-screen bg-[#0F0D0B] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <span className="text-xl">☕</span>
          <span className="text-[#F5EFE6] font-bold text-base tracking-wide">Basecamp Coffee</span>
        </div>

        {/* Card */}
        <div className="bg-[#1A1612] border border-[#2E2820] rounded-2xl p-8">
          {/* Progress */}
          <div className="flex justify-between items-center mb-6">
            <span className="text-[#D4A853] text-xs font-semibold uppercase tracking-widest">
              What&apos;s Your Coffee Personality
            </span>
            <span className="text-[#D4A853] text-xs font-bold tracking-wide">
              {currentQuestion + 1} / {questions.length}
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-[2px] bg-[#2E2820] mb-8 rounded-full">
            <div
              className="h-full bg-[#D4A853] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Question */}
          <h2 className="text-[#F5EFE6] text-2xl font-bold mb-2 leading-snug">{q.question}</h2>
          <p className="text-[#7A6E64] text-sm mb-8">Choose the one that feels most like you</p>

          {/* Answers */}
          <div className="space-y-3 mb-8">
            {q.answers.map((answer, i) => {
              const labels = ['A', 'B', 'C', 'D'];
              const isSelected = selected === answer.personality;
              return (
                <button
                  key={answer.personality}
                  onClick={() => selectAnswer(answer.personality)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-[#D4A853] bg-[#D4A853]/5 text-[#F5EFE6]'
                      : 'border-[#2E2820] text-[#9E8E82] hover:border-[#4A3D30] hover:text-[#F5EFE6]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold flex-shrink-0 border transition-all ${
                      isSelected ? 'bg-[#D4A853] text-[#1A1612] border-[#D4A853]' : 'border-[#3A3028] text-[#7A6E64]'
                    }`}
                  >
                    {labels[i]}
                  </span>
                  <span className="text-lg flex-shrink-0">{answer.emoji}</span>
                  <span className="text-sm font-medium">{answer.text}</span>
                </button>
              );
            })}
          </div>

          {/* Next button */}
          <button
            onClick={handleNext}
            disabled={!selected}
            className={`w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest transition-all ${
              selected
                ? 'bg-[#D4A853] text-[#1A1612] hover:bg-[#E0BC70] cursor-pointer'
                : 'bg-[#2A2218] text-[#7A6E64] cursor-not-allowed'
            }`}
          >
            {isLast ? 'See My Results →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
