import nltk
from nltk.tokenize import sent_tokenize
import re

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

def extract_important_terms(text, max_terms=10):
    """Extract important terms for flashcards using simple heuristics"""
    sentences = sent_tokenize(text)
    important_terms = []
    
    # Patterns for definitions and important concepts
    definition_patterns = [
        r'is (?:a|an|the) [A-Za-z]+',
        r'refers to',
        r'means that',
        r'defined as',
        r'known as'
    ]
    
    for sentence in sentences:
        sentence_clean = re.sub(r'[^\w\s]', ' ', sentence)
        words = sentence_clean.split()
        
        # Look for definition patterns
        for pattern in definition_patterns:
            if re.search(pattern, sentence.lower()):
                # Extract potential term (usually the subject of the sentence)
                if len(words) > 0:
                    # Take first few words as term, rest as definition
                    term = ' '.join(words[:3])
                    definition = sentence
                    important_terms.append({
                        'term': term,
                        'definition': definition
                    })
                    break
        
        # Look for capitalized terms (proper nouns/acronyms)
        capitalized_words = [word for word in words if word.istitle() and len(word) > 2]
        for word in capitalized_words[:2]:  # Limit to 2 per sentence
            important_terms.append({
                'term': word,
                'definition': f"Important concept mentioned in: {sentence[:100]}..."
            })
    
    # Remove duplicates
    unique_terms = []
    seen_terms = set()
    for term in important_terms:
        if term['term'] not in seen_terms:
            unique_terms.append(term)
            seen_terms.add(term['term'])
    
    return unique_terms[:max_terms]

def generate_key_concepts(text, max_concepts=8):
    """Generate key concepts from the text"""
    sentences = sent_tokenize(text)
    concepts = []
    
    # Simple heuristic: look for sentences that seem to contain key information
    for sentence in sentences:
        lower_sentence = sentence.lower()
        
        # Score sentences based on indicators of importance
        score = 0
        
        # Positive indicators
        if any(word in lower_sentence for word in ['important', 'key', 'essential', 'crucial']):
            score += 3
        if any(word in lower_sentence for word in ['definition', 'means', 'refers']):
            score += 2
        if any(word in lower_sentence for word in ['however', 'therefore', 'consequently']):
            score += 1
        
        # Medium length sentences (FIXED SYNTAX)
        word_count = len(sentence.split())
        if 8 <= word_count <= 25:  # Fixed: using proper Python comparison
            score += 1
        
        if score >= 2:
            concepts.append(sentence)
    
    return concepts[:max_concepts]

def generate_flashcards(text):
    """Generate flashcards from text content"""
    try:
        important_terms = extract_important_terms(text)
        key_concepts = generate_key_concepts(text)
        
        flashcards = []
        
        # Create flashcards from important terms
        for term in important_terms:
            flashcards.append({
                'type': 'definition',
                'front': f"What is {term['term']}?",
                'back': term['definition'],
                'category': 'Terminology'
            })
        
        # Create flashcards from key concepts
        for i, concept in enumerate(key_concepts):
            # Create question-answer pairs
            if len(concept.split()) > 5:  # Only use substantial concepts
                flashcards.append({
                    'type': 'concept',
                    'front': f"Explain this concept: {concept[:100]}...",
                    'back': concept,
                    'category': 'Key Concepts'
                })
        
        # If we don't have enough flashcards, create some from sentence pairs
        if len(flashcards) < 5:
            sentences = sent_tokenize(text)
            for i in range(0, min(len(sentences)-1, 3)):
                if len(sentences[i].split()) > 4 and len(sentences[i+1].split()) > 4:
                    flashcards.append({
                        'type': 'qa',
                        'front': sentences[i] + " What follows?",
                        'back': sentences[i+1],
                        'category': 'Content'
                    })
        
        return flashcards[:10]  # Return max 10 flashcards
    
    except Exception as e:
        # Fallback: create simple flashcards from sentences
        sentences = sent_tokenize(text)
        fallback_flashcards = []
        
        for i, sentence in enumerate(sentences[:5]):
            fallback_flashcards.append({
                'type': 'fallback',
                'front': f"Key point {i+1}",
                'back': sentence,
                'category': 'Content'
            })
        
        return fallback_flashcards