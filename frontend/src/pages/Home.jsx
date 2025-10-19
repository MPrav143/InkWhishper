import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadFile, healthCheck } from '../services/api'

const Home = () => {
  const [file, setFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const [backendStatus, setBackendStatus] = useState('checking')
  const navigate = useNavigate()

  // Check backend connection on component mount
  useEffect(() => {
    checkBackendConnection()
  }, [])

  const checkBackendConnection = async () => {
    try {
      setBackendStatus('checking')
      const response = await healthCheck()
      if (response.data.status === 'healthy') {
        setBackendStatus('connected')
      } else {
        setBackendStatus('error')
      }
    } catch (error) {
      console.error('Backend connection failed:', error)
      setBackendStatus('error')
    }
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      const fileExtension = selectedFile.name.split('.').pop().toLowerCase()
      const allowedExtensions = ['pdf', 'docx', 'txt']
      
      if (allowedExtensions.includes(fileExtension)) {
        setFile(selectedFile)
        setError('')
      } else {
        setError('Please select a PDF, DOCX, or TXT file.')
        setFile(null)
      }
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first.')
      return
    }

    if (backendStatus !== 'connected') {
      setError('Backend server is not connected. Please make sure the Python backend is running on port 5000.')
      return
    }

    setIsUploading(true)
    setError('')

    try {
      console.log('Starting file upload...')
      const response = await uploadFile(file)
      console.log('Upload successful:', response.data)

      localStorage.setItem('documentContent', response.data.content)
      localStorage.setItem('fileName', response.data.filename)
      navigate('/summary')
    } catch (err) {
      console.error('Upload failed:', err)
      setError(err.message || 'Failed to upload file. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const getStatusColor = () => {
    switch (backendStatus) {
      case 'connected': return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-400'
      case 'error': return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-400'
      default: return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-400'
    }
  }

  const getStatusText = () => {
    switch (backendStatus) {
      case 'connected': return 'Backend Connected ✓'
      case 'error': return 'Backend Not Connected ✗'
      default: return 'Checking Backend...'
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6">
      {/* Hero Section */}
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
          AI-Powered Document Summarizer
        </h1>
        <p className="text-base sm:text-xl opacity-80 mb-4 sm:mb-6">
          Upload your study materials and get instant summaries, flashcards, and practice questions
        </p>
        
        {/* Backend Status Indicator */}
        <div className={`inline-flex items-center px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium ${getStatusColor()}`}>
          <span className="mr-2">{getStatusText()}</span>
          {backendStatus === 'error' && (
            <button 
              onClick={checkBackendConnection}
              className="ml-2 underline text-xs sm:text-sm"
            >
              Retry
            </button>
          )}
        </div>
      </div>

      {/* Upload Section */}
      <div className={`bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl p-4 sm:p-6 md:p-8 border-2 border-dashed ${
        file ? 'border-green-500' : 'border-gray-300 dark:border-gray-600'
      } transition-colors mb-8 sm:mb-12`}>
        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <span className="text-xl sm:text-2xl">📚</span>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-semibold mb-2">Upload Your Document</h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-4 sm:mb-6">
            Supported formats: PDF, DOCX, TXT (Max 16MB)
          </p>

          <div className="mb-4 sm:mb-6">
            <input
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.docx,.txt"
              className="hidden"
              id="file-upload"
              disabled={backendStatus !== 'connected'}
            />
            <label
              htmlFor="file-upload"
              className={`cursor-pointer px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors inline-block text-sm sm:text-base min-h-[44px] flex items-center justify-center ${
                backendStatus === 'connected'
                  ? 'bg-blue-500 hover:bg-blue-600 text-white'
                  : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }`}
            >
              Choose File
            </label>
          </div>

          {file && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-green-700 dark:text-green-400 font-medium text-sm sm:text-base">
                ✓ Selected: {file.name}
              </p>
              <p className="text-xs sm:text-sm text-green-600 dark:text-green-500 mt-1">
                File size: {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-red-700 dark:text-red-400 text-sm sm:text-base">{error}</p>
              {backendStatus === 'error' && (
                <p className="text-xs sm:text-sm mt-2">
                  Make sure to run: <code className="bg-gray-200 dark:bg-gray-700 px-1 sm:px-2 py-1 rounded text-xs">python app.py</code> in the backend directory
                </p>
              )}
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || isUploading || backendStatus !== 'connected'}
            className={`w-full py-3 sm:py-4 rounded-lg font-semibold text-base sm:text-lg transition-colors min-h-[44px] flex items-center justify-center ${
              !file || isUploading || backendStatus !== 'connected'
                ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isUploading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-white mr-2"></div>
                Processing...
              </div>
            ) : (
              'Process Document'
            )}
          </button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <FeatureCard
          icon="📝"
          title="Smart Summaries"
          description="Get concise AI-generated summaries highlighting key points and main ideas"
        />
        <FeatureCard
          icon="🎴"
          title="Flashcards"
          description="Automatically generate flashcards for important terms and concepts"
        />
        <FeatureCard
          icon="❓"
          title="Practice Questions"
          description="Test your knowledge with auto-generated multiple choice and short answer questions"
        />
      </div>
    </div>
  )
}

// Updated FeatureCard with responsive design
const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-lg border border-gray-200 dark:border-gray-700 h-full">
    <div className="text-2xl sm:text-3xl mb-3 sm:mb-4">{icon}</div>
    <h3 className="text-base sm:text-lg font-semibold mb-2">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm leading-relaxed">{description}</p>
  </div>
)

export default Home