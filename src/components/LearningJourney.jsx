import React, { useState, useEffect } from 'react';
import './LearningJourney.css';

const VIDEO_ID = 'PlEWl4nsnWQ';

const learningPaths = {
  Beginner: [
    {
      title: 'Introduction to Stock Market',
      description: 'Understand stock exchanges, investing and how the stock market works.',
      start: 520
    },
    {
      title: 'Understanding Stocks',
      description: 'Learn about shares, stock ownership and how investors participate in companies.',
      start: 520
    },
    {
      title: 'What are Mutual Funds?',
      description: 'Understand mutual funds, fund managers and pooled investments.',
      start: 1676
    },
    {
      title: 'Introduction to SIP',
      description: 'Learn systematic investment plans and the importance of regular investing.',
      start: 1136
    },
    {
      title: 'Understanding Investment Risk',
      description: 'Discover investment risks, market fluctuations and risk management.',
      start: 750
    },
    {
      title: 'Portfolio Diversification',
      description: 'Understand why spreading investments across assets matters.',
      start: 750
    },
    {
      title: 'Investment Basics Quiz',
      description: 'Test your understanding of basic investment concepts.',
      start: 0
    }
  ],

  Intermediate: [
    {
      title: 'Fundamental Analysis',
      description: 'Understand how company financial performance can be evaluated.',
      start: 520
    },
    {
      title: 'Technical Analysis Basics',
      description: 'Learn the basics of charts, price movements and technical indicators.',
      start: 520
    },
    {
      title: 'Understanding Market Trends',
      description: 'Explore market movements and factors influencing investments.',
      start: 520
    },
    {
      title: 'Asset Allocation',
      description: 'Learn how investments can be distributed across different asset classes.',
      start: 750
    },
    {
      title: 'Risk Management',
      description: 'Explore techniques to understand and manage investment risks.',
      start: 750
    },
    {
      title: 'Portfolio Management',
      description: 'Understand portfolio monitoring and investment distribution.',
      start: 750
    },
    {
      title: 'Investment Strategy Quiz',
      description: 'Evaluate your understanding of intermediate investment concepts.',
      start: 0
    }
  ],

  Advanced: [
    {
      title: 'Advanced Portfolio Strategies',
      description: 'Explore portfolio construction and investment strategy concepts.',
      start: 750
    },
    {
      title: 'Equity Valuation',
      description: 'Understand the concepts involved in evaluating company shares.',
      start: 520
    },
    {
      title: 'Derivatives Fundamentals',
      description: 'Introduction to futures, options and derivative instruments.',
      start: 520
    },
    {
      title: 'Market Psychology',
      description: 'Understand investor behaviour and emotional decision-making.',
      start: 520
    },
    {
      title: 'Advanced Risk Management',
      description: 'Explore portfolio risk and diversification concepts.',
      start: 750
    },
    {
      title: 'Portfolio Optimization',
      description: 'Learn how investors evaluate portfolio allocation and performance.',
      start: 750
    },
    {
      title: 'Advanced Investment Quiz',
      description: 'Test your knowledge of advanced investment concepts.',
      start: 0
    }
  ]
};

function LearningJourney() {

  const [level, setLevel] = useState('Beginner');

  const [completed, setCompleted] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('equitynest_learning_progress')
      ) || [];
    } catch {
      return [];
    }
  });

  const [selectedLesson, setSelectedLesson] = useState(0);

  const lessons = learningPaths[level];

  const currentLesson = lessons[selectedLesson];

  useEffect(() => {
    localStorage.setItem(
      'equitynest_learning_progress',
      JSON.stringify(completed)
    );
  }, [completed]);

  const getLessonId = (index) => `${level}-${index}`;

  const isCompleted = (index) =>
    completed.includes(getLessonId(index));

  const toggleLesson = (index) => {

    const lessonId = getLessonId(index);

    setCompleted(previous =>
      previous.includes(lessonId)
        ? previous.filter(item => item !== lessonId)
        : [...previous, lessonId]
    );

  };

  const completedCount = lessons.filter((_, index) =>
    isCompleted(index)
  ).length;

  const progress = Math.round(
    (completedCount / lessons.length) * 100
  );

  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    currentLesson.title + ' investment education'
  )}`;

  const videoUrl = `https://www.youtube.com/embed/${VIDEO_ID}?start=${currentLesson.start}`;

  return (

    <div className="learning-container">

      {/* Header */}

      <div className="learning-header">

        <div>
          <h1>Investment Learning Journey</h1>

          <p>
            Learn investing step by step with EquityNest.
          </p>
        </div>

        <div className="learning-badge">
          🌱 Smart Investor Journey
        </div>

      </div>

      {/* Welcome */}

      <div className="learning-welcome">

        <h2>Grow Your Financial Knowledge 🚀</h2>

        <p>
          Watch educational videos, understand investment
          concepts and track your learning progress.
        </p>

      </div>

      {/* Learning Levels */}

      <div className="level-section">

        <h2>Choose Your Learning Level</h2>

        <div className="level-cards">

          {['Beginner', 'Intermediate', 'Advanced'].map(item => (

            <button
              key={item}
              className={`level-card ${
                level === item ? 'selected' : ''
              }`}
              onClick={() => {
                setLevel(item);
                setSelectedLesson(0);
              }}
            >

              <h3>
                {item === 'Beginner' ? '🌱' :
                 item === 'Intermediate' ? '📈' : '💎'}
              </h3>

              <h3>{item}</h3>

              <p>
                {item === 'Beginner'
                  ? 'Start with investment basics'
                  : item === 'Intermediate'
                  ? 'Improve your investment skills'
                  : 'Explore advanced concepts'}
              </p>

            </button>

          ))}

        </div>

      </div>

      {/* Progress */}

      <div className="progress-section">

        <div className="progress-heading">

          <div>
            <h2>Your Learning Progress</h2>

            <p>
              {completedCount} of {lessons.length} lessons completed
            </p>
          </div>

          <h2>{progress}%</h2>

        </div>

        <div className="progress-bar">

          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />

        </div>

      </div>

      {/* Selected Lesson */}

      <div className="lesson-section">

        <h2>{level} Learning Path</h2>

        <div className="lesson-list">

          {lessons.map((lesson, index) => (

            <div
              className={`lesson-card ${
                selectedLesson === index ? 'active-lesson' : ''
              }`}
              key={`${level}-${index}`}
              onClick={() => setSelectedLesson(index)}
              style={{ cursor: 'pointer' }}
            >

              <div className="lesson-number">
                {isCompleted(index) ? '✓' : index + 1}
              </div>

              <div className="lesson-info">

                <h3>{lesson.title}</h3>

                <p>
                  {isCompleted(index)
                    ? 'Lesson completed'
                    : 'Learn this concept and improve your knowledge'}
                </p>

              </div>

              <button
                className={isCompleted(index)
                  ? 'completed-button'
                  : 'lesson-button'}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedLesson(index);
                }}
              >
                {isCompleted(index) ? 'Completed' : 'Start Learning'}
              </button>

            </div>

          ))}

        </div>

      </div>

      {/* Video Learning Area */}

      <div className="video-learning-section">

        <div className="video-learning-header">

          <div>
            <span>VIDEO LESSON</span>

            <h2>{currentLesson.title}</h2>

            <p>{currentLesson.description}</p>
          </div>

          <span className="video-level">
            {level}
          </span>

        </div>

        <div className="learning-video">

          <iframe
            key={`${level}-${selectedLesson}`}
            src={videoUrl}
            title={currentLesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />

        </div>

        <p className="video-note">
          Educational video resource from NSE India.
          Explore the topic-specific YouTube search for additional lessons.
        </p>

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="youtube-resource-link"
        >
          ▶ Find More Videos on This Topic
        </a>

        <div className="lesson-actions">

          <button
            className="lesson-button"
            disabled={selectedLesson === 0}
            onClick={() => setSelectedLesson(previous => previous - 1)}
          >
            ← Previous Lesson
          </button>

          <button
            className={isCompleted(selectedLesson)
              ? 'completed-button'
              : 'lesson-button'}
            onClick={() => toggleLesson(selectedLesson)}
          >
            {isCompleted(selectedLesson)
              ? '✓ Completed'
              : '✓ Mark Complete'}
          </button>

          <button
            className="lesson-button"
            disabled={selectedLesson === lessons.length - 1}
            onClick={() => setSelectedLesson(previous => previous + 1)}
          >
            Next Lesson →
          </button>

        </div>

      </div>

      {/* Success */}

      {progress === 100 && (

        <div className="learning-success">

          🎉 Congratulations!

          <p>
            You successfully completed the {level} Learning Path!
          </p>

        </div>

      )}

    </div>

  );

}

export default LearningJourney;