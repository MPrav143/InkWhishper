from transformers import pipeline
import nltk
from nltk.tokenize import sent_tokenize
import re

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

class Summarizer:
    def __init__(self):
        try:
            # Try using a smaller, faster model first
            self.summarizer = pipeline(
                "summarization",
                model="facebook/bart-large-cnn",  # Keep the original model
                tokenizer="facebook/bart-large-cnn"
            )
        except Exception as e:
            print(f"Could not load BART model: {e}")
            print("Falling back to smaller model...")
            try:
                self.summarizer = pipeline(
                    "summarization",
                    model="sshleifer/distilbart-cnn-12-6",  # Smaller, faster model
                    tokenizer="sshleifer/distilbart-cnn-12-6"
                )
            except Exception as e2:
                print(f"Could not load any summarization model: {e2}")
                self.summarizer = None
    
    def chunk_text(self, text, max_chunk_length=1024):
        """Split text into chunks that fit the model's maximum length"""
        sentences = sent_tokenize(text)
        chunks = []
        current_chunk = ""
        
        for sentence in sentences:
            if len(current_chunk + sentence) < max_chunk_length:
                current_chunk += " " + sentence
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                current_chunk = sentence
        
        if current_chunk:
            chunks.append(current_chunk.strip())
        
        return chunks
    
    def extract_key_points(self, text, num_points=5):
        """Extract key points using simple heuristic approach"""
        sentences = sent_tokenize(text)
        
        # Simple scoring based on position and length
        scored_sentences = []
        for i, sentence in enumerate(sentences):
            score = 0
            # Prefer sentences at beginning of paragraphs
            if i < len(sentences) * 0.3:  # First 30% of sentences
                score += 2
            
            # Prefer medium-length sentences (FIXED SYNTAX)
            word_count = len(sentence.split())
            if 10 <= word_count <= 25:
                score += 1
            
            # Prefer sentences with key indicators
            key_indicators = ['important', 'key', 'significantly', 'crucial', 'essential', 'major']
            if any(indicator in sentence.lower() for indicator in key_indicators):
                score += 2
            
            scored_sentences.append((sentence, score))
        
        # Sort by score and take top sentences
        scored_sentences.sort(key=lambda x: x[1], reverse=True)
        key_points = [sentence for sentence, score in scored_sentences[:num_points]]
        
        return key_points
    
    def summarize(self, text, max_length=150, min_length=30):
        """Generate summary using available model or fallback"""
        try:
            # Clean and preprocess text
            text = re.sub(r'\s+', ' ', text).strip()
            
            if len(text.split()) < 50:
                return {
                    'summary': text[:500],  # Return first 500 chars for very short texts
                    'key_points': self.extract_key_points(text),
                    'original_length': len(text),
                    'summary_length': min(len(text), 500)
                }
            
            # If no summarizer is available, use extractive summarization
            if not self.summarizer:
                return self.fallback_summarize(text)
            
            # Split text into chunks if too long
            chunks = self.chunk_text(text)
            summaries = []
            
            for chunk in chunks:
                if len(chunk.split()) > 30:  # Only summarize chunks with sufficient content
                    summary = self.summarizer(
                        chunk,
                        max_length=max_length,
                        min_length=min_length,
                        do_sample=False
                    )[0]['summary_text']
                    summaries.append(summary)
            
            # Combine chunk summaries
            combined_summary = " ".join(summaries)
            
            # If combined summary is still too long, summarize again
            if len(combined_summary.split()) > max_length:
                combined_summary = self.summarizer(
                    combined_summary,
                    max_length=max_length,
                    min_length=min_length,
                    do_sample=False
                )[0]['summary_text']
            
            return {
                'summary': combined_summary,
                'key_points': self.extract_key_points(combined_summary),
                'original_length': len(text),
                'summary_length': len(combined_summary)
            }
            
        except Exception as e:
            # Fallback to extractive summarization
            return self.fallback_summarize(text)
    
    def fallback_summarize(self, text):
        """Fallback summarization method when AI model fails"""
        sentences = sent_tokenize(text)
        # Take first 3-5 sentences as summary
        num_sentences = min(5, max(3, len(sentences) // 4))
        fallback_summary = " ".join(sentences[:num_sentences])
        
        return {
            'summary': fallback_summary,
            'key_points': self.extract_key_points(fallback_summary),
            'original_length': len(text),
            'summary_length': len(fallback_summary),
            'note': 'Used fallback summarization method'
        }

# Global summarizer instance
summarizer = Summarizer()

def generate_summary(text):
    """Public function to generate summary"""
    return summarizer.summarize(text)