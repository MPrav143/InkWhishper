import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const Questions = () => {
  const [questions, setQuestions] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [userAnswers, setUserAnswers] = useState({})
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    generateQuestions()
  }, [])

  const generateQuestions = async () => {
    const content = localStorage.getItem('documentContent')
    if (!content) {
      setError('No document content found. Please upload a file first.')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await axios.post('/api/questions', { text: content })
      setQuestions(response.data.questions)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate questions. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAnswerSelect = (questionIndex, answer) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }))
  }

  const calculateScore = () => {
    let correct = 0
    questions.forEach((question, index) => {
      if (userAnswers[index] === question.correct_answer) {
        correct++
      }
    })
    return correct
  }

  const resetQuiz = () => {
    setUserAnswers({})
    setShowResults(false)
  }

  if (!localStorage.getItem('documentContent')) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4">No Document Found</h2>
          <p className="mb-6 text-sm sm:text-base">Please upload a document first to generate practice questions.</p>
          <Link
            to="/"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors text-sm sm:text-base inline-block"
          >
            Upload Document
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header Section - Made responsive */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Practice Questions</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
            File: {localStorage.getItem('fileName')}
          </p>
        </div>
        <Link
          to="/flashcards"
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-3 sm:py-2 rounded-lg transition-colors text-sm sm:text-base flex items-center justify-center gap-2 w-full sm:w-auto order-first sm:order-last"
        >
          <span>←</span>
          <span>Back to Flashcards</span>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 sm:p-6 mb-6">
          <p className="text-red-700 dark:text-red-400 text-sm sm:text-base">{error}</p>
        </div>
      )}

      {isGenerating ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 sm:p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-base sm:text-lg">Generating practice questions...</p>
          <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-2">
            Creating multiple choice and short answer questions
          </p>
        </div>
      ) : questions.length > 0 ? (
        <div className="space-y-4 sm:space-y-6">
          {!showResults ? (
            <>
              {/* Quiz Instructions */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold mb-2">Quiz Instructions</h2>
                <p className="text-sm sm:text-base mb-2">Answer all questions below. Once completed, click "Check Answers" to see your score and review the correct answers.</p>
                <p className="text-xs sm:text-sm text-blue-600 dark:text-blue-400">
                  Total questions: {questions.length}
                </p>
              </div>

              {/* Questions List */}
              {questions.map((question, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6">
                  <div className="flex items-start mb-3 sm:mb-4">
                    <span className="bg-blue-500 text-white text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full mr-2 sm:mr-3 flex-shrink-0">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 break-words">{question.question}</h3>
                      <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs px-2 py-1 rounded inline-block">
                        {question.category} • {question.type}
                      </span>
                    </div>
                  </div>

                  {question.type === 'multiple_choice' ? (
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <label 
                          key={optionIndex} 
                          className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer text-sm sm:text-base min-h-[44px]"
                        >
                          <input
                            type="radio"
                            name={`question-${index}`}
                            value={option}
                            checked={userAnswers[index] === option}
                            onChange={() => handleAnswerSelect(index, option)}
                            className="text-blue-500"
                          />
                          <span className="break-words flex-1">{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div>
                      <textarea
                        value={userAnswers[index] || ''}
                        onChange={(e) => handleAnswerSelect(index, e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full h-24 sm:h-32 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 resize-none text-sm sm:text-base"
                      />
                    </div>
                  )}
                </div>
              ))}

              {/* Check Answers Button */}
              <div className="flex justify-center">
                <button
                  onClick={() => setShowResults(true)}
                  disabled={Object.keys(userAnswers).length !== questions.length}
                  className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold text-base sm:text-lg transition-colors min-h-[44px] w-full sm:w-auto"
                >
                  Check Answers
                </button>
              </div>
            </>
          ) : (
            /* Results Section */
            <div className="space-y-4 sm:space-y-6">
              {/* Quiz Results Summary */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 text-center">
                <h2 className="text-xl sm:text-2xl font-bold mb-4">Quiz Results</h2>
                <div className="text-3xl sm:text-4xl font-bold text-blue-500 mb-2">
                  {calculateScore()} / {questions.length}
                </div>
                <p className="text-base sm:text-lg mb-4">
                  {calculateScore() === questions.length ? 'Perfect score! 🎉' : 
                   calculateScore() >= questions.length * 0.7 ? 'Great job! 👍' : 
                   'Keep practicing! 💪'}
                </p>
                <button
                  onClick={resetQuiz}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base min-h-[44px] w-full sm:w-auto"
                >
                  Try Again
                </button>
              </div>

              {/* Detailed Results */}
              {questions.map((question, index) => {
                const isCorrect = userAnswers[index] === question.correct_answer
                return (
                  <div 
                    key={index} 
                    className={`rounded-xl shadow-lg p-4 sm:p-6 border-2 ${
                      isCorrect 
                        ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20' 
                        : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                    }`}
                  >
                    <div className="flex items-start mb-3 sm:mb-4">
                      <span className={`text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full mr-2 sm:mr-3 flex-shrink-0 ${
                        isCorrect 
                          ? 'bg-green-500 text-white' 
                          : 'bg-red-500 text-white'
                      }`}>
                        {isCorrect ? '✓' : '✗'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold break-words">{question.question}</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <h4 className="font-semibold text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1 sm:mb-2">
                          Your Answer:
                        </h4>
                        <p className={`p-2 sm:p-3 rounded-lg text-sm sm:text-base break-words ${
                          isCorrect 
                            ? 'bg-green-100 dark:bg-green-800/30 text-green-800 dark:text-green-300' 
                            : 'bg-red-100 dark:bg-red-800/30 text-red-800 dark:text-red-300'
                        }`}>
                          {userAnswers[index] || 'No answer provided'}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1 sm:mb-2">
                          Correct Answer:
                        </h4>
                        <p className="p-2 sm:p-3 rounded-lg bg-blue-100 dark:bg-blue-800/30 text-blue-800 dark:text-blue-300 text-sm sm:text-base break-words">
                          {question.correct_answer}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}

export default Questions