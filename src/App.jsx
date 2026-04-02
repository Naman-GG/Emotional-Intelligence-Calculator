import React, { useState, useEffect } from 'react';
import classNames from 'classnames';
import { Play, ArrowRight, Brain, Activity, CheckCircle, RefreshCcw } from 'lucide-react';
import { CORE_QUESTIONS, EFFECTIVENESS_QUESTIONS } from './questions';
import './index.css';

// Combine questions
const ALL_QUESTIONS = [...CORE_QUESTIONS, ...EFFECTIVENESS_QUESTIONS];

export default function App() {
  const [currentView, setCurrentView] = useState('landing'); // landing, questionnaire, results
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Group questions by dimension for sections
  const PAGE_SIZE = 5;
  const isQuestionnaireComplete = Object.keys(answers).length === ALL_QUESTIONS.length;
  
  const handleStart = () => setCurrentView('questionnaire');
  
  const handleAnswer = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    // Auto advance after slight delay if not at the end of the page
    if (currentQuestionIndex < ALL_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQuestionIndex(prev => prev + 1), 400);
    } else if (Object.keys(answers).length + 1 === ALL_QUESTIONS.length) {
      // Actually we wait until user clicks "Calculate Results" but auto-scroll helps
    }
  };

  const handleCalculate = () => setCurrentView('results');

  const handleReset = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setCurrentView('landing');
  };

  const getResults = () => {
    // Tally scores
    let coreScore = 0;
    CORE_QUESTIONS.forEach(q => { coreScore += answers[q.id] || 0; });
    
    let effectScore = 0;
    EFFECTIVENESS_QUESTIONS.forEach(q => { effectScore += answers[q.id] || 0; });

    let category = '';
    let description = '';
    let actionItem = '';

    if (coreScore >= 101) {
      category = 'High EI';
      description = 'You demonstrate exceptional emotional intelligence capability. Highly capable of handling complex interpersonal dynamics, managing stressful reactions gracefully, and inspiring others.';
      actionItem = 'Recommended for leadership roles or tasks requiring high-stakes diplomacy and negotiation.';
    } else if (coreScore >= 76) {
      category = 'Moderate EI';
      description = 'You possess functional emotional intelligence. You manage relationships well generally but may struggle in highly emotionally charged situations or have specific blind spots.';
      actionItem = 'Target specific dimensions (like empathy or self-regulation) to elevate your capability to the next level of leadership.';
    } else {
      category = 'Low EI';
      description = 'You frequently struggle with emotional regulation, recognizing others feelings, or interpersonal communication.';
      actionItem = 'Focus on foundational EI training, mindfulness exercises, and building necessary workplace relationship skills.';
    }

    return { coreScore, effectScore, category, description, actionItem };
  };

  return (
    <>
      <div className="bg-ambient"></div>
      <main className="app-container">
        {currentView === 'landing' && <LandingView onStart={handleStart} />}
        {currentView === 'questionnaire' && (
          <QuestionnaireView 
            answers={answers} 
            onAnswer={handleAnswer} 
            currentIndex={currentQuestionIndex}
            setIndex={setCurrentQuestionIndex}
            onComplete={handleCalculate}
            isComplete={isQuestionnaireComplete}
          />
        )}
        {currentView === 'results' && <ResultsView getResults={getResults} onReset={handleReset} />}
      </main>
    </>
  );
}

function LandingView({ onStart }) {
  return (
    <div className="glass-card" style={{ textAlign: 'center', marginTop: 'auto', marginBottom: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
        <Brain size={64} className="text-gradient" color="#a855f7" />
      </div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
        Emotional Intelligence <br /><span className="text-gradient">Framework</span>
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
        Discover your emotional aptitude in the workplace. This 35-question tool maps your scores across 5 core dimensions and measures their impact on your effectiveness.
      </p>
      
      <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2.5rem', textAlign: 'left', display: 'inline-block' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>Rating Scale:</h3>
        <ul style={{ listStyle: 'none', color: 'var(--text-muted)' }}>
          <li><strong style={{color:'var(--text-main)'}}>1</strong> = Strongly Disagree</li>
          <li><strong style={{color:'var(--text-main)'}}>2</strong> = Disagree</li>
          <li><strong style={{color:'var(--text-main)'}}>3</strong> = Neutral</li>
          <li><strong style={{color:'var(--text-main)'}}>4</strong> = Agree</li>
          <li><strong style={{color:'var(--text-main)'}}>5</strong> = Strongly Agree</li>
        </ul>
      </div>
      
      <br />
      <button className="btn-primary" onClick={onStart}>
        Start Assessment <ArrowRight size={20} />
      </button>
    </div>
  );
}

function QuestionnaireView({ answers, onAnswer, currentIndex, setIndex, onComplete, isComplete }) {
  const currentQuestion = ALL_QUESTIONS[currentIndex];
  const progress = (Object.keys(answers).length / ALL_QUESTIONS.length) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={{ color: 'var(--text-muted)' }}>Question {currentIndex + 1} of {ALL_QUESTIONS.length}</span>
        <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>{Math.round(progress)}% Complete</span>
      </div>
      
      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
      </div>

      <div className="glass-card question-block" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="dimension-title">
          {currentIndex < 25 ? "Core EI:" : "Effectiveness:"} {currentQuestion.dimension}
        </div>
        <h2 className="question-text">{currentQuestion.text}</h2>
        
        <div className="likert-container">
          {[1, 2, 3, 4, 5].map((val) => (
            <button
              key={val}
              className={classNames('likert-btn', { selected: answers[currentQuestion.id] === val })}
              onClick={() => onAnswer(currentQuestion.id, val)}
            >
              <span style={{ fontSize: '1.25rem' }}>{val}</span>
              <span className="likert-label">
                {val === 1 && 'Strongly Disagree'}
                {val === 2 && 'Disagree'}
                {val === 3 && 'Neutral'}
                {val === 4 && 'Agree'}
                {val === 5 && 'Strongly Agree'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
        <button 
          onClick={() => setIndex(prev => Math.max(0, prev - 1))}
          style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-main)', padding: '0.75rem 1.5rem', borderRadius: '30px', cursor: 'pointer', opacity: currentIndex === 0 ? 0.3 : 1 }}
          disabled={currentIndex === 0}
        >
          Previous
        </button>

        {isComplete ? (
          <button className="btn-primary" onClick={onComplete}>
            Calculate Results <Activity size={20} />
          </button>
        ) : (
          <button 
            onClick={() => setIndex(prev => Math.min(ALL_QUESTIONS.length - 1, prev + 1))}
            style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-main)', padding: '0.75rem 1.5rem', borderRadius: '30px', cursor: 'pointer' }}
          >
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}

function ResultsView({ getResults, onReset }) {
  const result = getResults();
  
  // Calculate percentage for the SVG dial (125 is max score for Core EI)
  const percentage = Math.round((result.coreScore / 125) * 100);

  return (
    <div className="glass-card" style={{ animation: 'fadeIn 0.6s ease' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '2rem' }}>Your Assessment Results</h2>
      </div>

      <div className="score-circle" style={{ '--percentage': `${percentage}%` }}>
        <div className="score-value">{result.coreScore}</div>
        <div className="score-label">/ 125 Score</div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h3 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }} className="text-gradient">
          {result.category}
        </h3>
        <p style={{ color: 'var(--text-main)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
          {result.description}
        </p>
      </div>

      <div className="results-grid">
        <div className="results-card">
          <h4>HR & Placement Action</h4>
          <p>{result.actionItem}</p>
        </div>
        <div className="results-card">
          <h4>Workplace Effectiveness</h4>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: '#ec4899' }}>{result.effectScore}</span>
            <span style={{ color: 'var(--text-muted)', marginBottom: '5px' }}>/ 50 Score</span>
          </div>
          <p>This score evaluates how your base EI translates into specific outcomes like Teamwork and Conflict Resolution.</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem' }}>
        <button onClick={onReset} style={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-main)', padding: '0.75rem 1.5rem', borderRadius: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCcw size={16} /> Retake Assessment
        </button>
      </div>
    </div>
  );
}
