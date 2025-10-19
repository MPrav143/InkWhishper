import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const Flashcards = () => {
  const [flashcards, setFlashcards] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  useEffect(() => {
    generateFlashcards()
  }, [])

  const generateFlashcards = async () => {
    const content = localStorage.getItem('documentContent')
    if (!content) {
      setError('No document content found. Please upload a file first.')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await axios.post('/api/flashcards', { text: content })
      setFlashcards(response.data.flashcards)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate flashcards. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const nextCard = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev + 1) % flashcards.length)
  }

  const prevCard = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length)
  }

  // If no document found
  if (!localStorage.getItem('documentContent')) {
    return (
      <div className="max-w-4xl mx-auto text-center mt-12">
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-8">
          <h2 className="text-2xl font-bold mb-4">No Document Found</h2>
          <p className="mb-6">Please upload a document first to generate flashcards.</p>
          <Link
            to="/"
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Upload Document
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Study Flashcards</h1>
          <p className="text-gray-600 dark:text-gray-400">
            File: {localStorage.getItem('fileName')}
          </p>
        </div>
        <Link
          to="/questions"
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Practice Questions →
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 mb-6">
          <p className="text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-lg">Generating flashcards...</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">
            Analyzing key concepts and definitions
          </p>
        </div>
      )}

      {/* Flashcards Display */}
      {!isGenerating && flashcards.length > 0 && (
        <>
          <div className="flex justify-center mb-8">
            <div
              className={`relative w-80 md:w-96 h-48 md:h-64 cursor-pointer transition-transform duration-500 [transform-style:preserve-3d] ${
                isFlipped ? '[transform:rotateY(180deg)]' : ''
              }`}
              onClick={() => setIsFlipped(!isFlipped)}
            >
              {/* Front Side */}
              <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-gray-200 dark:border-gray-700 p-6 [backface-visibility:hidden] flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
                    {flashcards[currentIndex].category}
                  </span>
                  <span className="text-sm text-gray-500">
                    {currentIndex + 1} / {flashcards.length}
                  </span>
                </div>
                <div className="flex-1 flex items-center justify-center text-center">
                  <h3 className="text-xl font-semibold">{flashcards[currentIndex].front}</h3>
                </div>
                <div className="text-center text-sm text-gray-500 mt-4">👆 Click to flip</div>
              </div>

              {/* Back Side */}
              <div className="absolute inset-0 bg-green-500 text-white rounded-xl shadow-2xl p-6 [backface-visibility:hidden] [transform:rotateY(180deg)] flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-green-600 text-white text-xs px-2 py-1 rounded">
                    Answer
                  </span>
                  <span className="text-sm text-green-200">
                    {currentIndex + 1} / {flashcards.length}
                  </span>
                </div>
                <div className="flex-1 flex items-center justify-center text-center">
                  <p className="text-lg">{flashcards[currentIndex].back}</p>
                </div>
                <div className="text-center text-sm text-green-200 mt-4">👆 Click to flip back</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-center space-x-4 mb-6">
            <button
              onClick={prevCard}
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              ← Previous
            </button>
            <button
              onClick={nextCard}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Next →
            </button>
          </div>

          {/* Progress Bar */}
          <div className="text-center mb-8">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Progress: {currentIndex + 1} of {flashcards.length} cards
            </p>
          </div>

          {/* Flashcards List */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">All Flashcards</h3>
            <div className="grid gap-3">
              {flashcards.map((card, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    index === currentIndex
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => {
                    setCurrentIndex(index)
                    setIsFlipped(false)
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded mr-2">
                        {card.category}
                      </span>
                      <span className="text-sm text-gray-500">{card.type}</span>
                    </div>
                    <span className="text-sm text-gray-500">#{index + 1}</span>
                  </div>
                  <p className="font-medium mt-2">{card.front}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Flashcards