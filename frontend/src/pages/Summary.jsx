import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const Summary = () => {
  const [summary, setSummary] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [isReading, setIsReading] = useState(false)
  const utteranceRef = useRef(null)

  useEffect(() => {
    generateSummary()
    // Cleanup any ongoing speech if component unmounts
    return () => {
      speechSynthesis.cancel()
    }
  }, [])

  const generateSummary = async () => {
    const content = localStorage.getItem('documentContent')
    if (!content) {
      setError('No document content found. Please upload a file first.')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await axios.post('/api/summarize', { text: content })
      setSummary(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate summary. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleTextToSpeech = () => {
    if (!summary?.summary) return

    // If currently reading, stop the speech
    if (isReading) {
      speechSynthesis.cancel()
      setIsReading(false)
      return
    }

    // Otherwise, start reading
    const utterance = new SpeechSynthesisUtterance(summary.summary)
    utterance.lang = 'en-US'
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.onend = () => setIsReading(false)

    utteranceRef.current = utterance
    speechSynthesis.speak(utterance)
    setIsReading(true)
  }

  if (!localStorage.getItem('documentContent')) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-4">No Document Found</h2>
          <p className="mb-6 text-sm sm:text-base">Please upload a document first to generate a summary.</p>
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Document Summary</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
            File: {localStorage.getItem('fileName')}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            onClick={handleTextToSpeech}
            disabled={!summary}
            className={`${
              isReading ? 'bg-red-500 hover:bg-red-600' : 'bg-purple-500 hover:bg-purple-600'
            } disabled:bg-gray-400 text-white px-4 py-3 sm:py-2 rounded-lg transition-colors text-sm sm:text-base flex items-center justify-center gap-2 order-2 sm:order-1`}
          >
            <span>{isReading ? '🛑' : '🔊'}</span>
            <span>{isReading ? 'Stop Reading' : 'Read Aloud'}</span>
          </button>

          <Link
            to="/flashcards"
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-3 sm:py-2 rounded-lg transition-colors text-sm sm:text-base flex items-center justify-center gap-2 order-1 sm:order-2"
          >
            <span>View Flashcards</span>
            <span className="hidden sm:inline">→</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 sm:p-6 mb-6">
          <p className="text-red-700 dark:text-red-400 text-sm sm:text-base">{error}</p>
        </div>
      )}

      {isGenerating ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 sm:p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-base sm:text-lg">Generating AI summary...</p>
          <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-2">
            This may take a few moments
          </p>
        </div>
      ) : summary ? (
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Main Summary Content */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center gap-2">
                <span>📋 AI Summary</span>
                {summary.note && (
                  <span className="text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded self-start sm:self-auto">
                    {summary.note}
                  </span>
                )}
              </h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-base sm:text-lg leading-relaxed whitespace-pre-wrap">{summary.summary}</p>
              </div>
              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-col sm:flex-row justify-between gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  <span>Original: {summary.original_length} chars</span>
                  <span>Summary: {summary.summary_length} chars</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-6">
              <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center">
                <span className="mr-2">🔑</span>
                Key Points
              </h3>
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {summary.key_points.map((point, index) => (
                  <li key={index} className="flex items-start">
                    <span className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 text-white rounded-full text-xs sm:text-sm flex items-center justify-center mt-0.5 mr-2 sm:mr-3">
                      {index + 1}
                    </span>
                    <span className="text-xs sm:text-sm leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 sm:space-y-3">
                <Link
                  to="/flashcards"
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <span>🎴</span>
                  <span>Study Flashcards</span>
                </Link>
                <Link
                  to="/questions"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <span>❓</span>
                  <span>Practice Questions</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Summary
