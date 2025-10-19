import nltk
from nltk.tokenize import sent_tokenize
import random

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

def generate_multiple_choice_questions(text, num_questions=3):
    """Generate multiple choice questions from text"""
    sentences = sent_tokenize(text)
    questions = []
    
    used_sentences = set()
    
    for sentence in sentences:
        if len(questions) >= num_questions:
            break
            
        word_count = len(sentence.split())
        if 8 <= word_count <= 25:  # Medium length sentences
            continue
            
        if sentence in used_sentences:
            continue
            
        # Create a fill-in-the-blank style question
        words = sentence.split()
        if len(words) > 5:
            # Remove a key word (prefer nouns)
            blank_index = -1
            for i, word in enumerate(words):
                if len(word) > 4 and word[0].isupper():  # Prefer capitalized words
                    blank_index = i
                    break
            
            if blank_index == -1:
                # If no capitalized word, pick a medium-length word
                for i, word in enumerate(words):
                    if 4 <= len(word) <= 8:
                        blank_index = i
                        break
            
            if blank_index != -1:
                correct_answer = words[blank_index]
                question_sentence = ' '.join(words[:blank_index] + ['______'] + words[blank_index+1:])
                
                # Generate distractors
                distractors = generate_distractors(correct_answer, words)
                
                questions.append({
                    'type': 'multiple_choice',
                    'question': f"Complete the following: {question_sentence}",
                    'correct_answer': correct_answer,
                    'options': [correct_answer] + distractors,
                    'category': 'Vocabulary'
                })
                
                used_sentences.add(sentence)
    
    return questions

def generate_distractors(correct_answer, context_words):
    """Generate plausible wrong answers"""
    distractors = []
    
    # Simple distractor generation based on word characteristics
    word_length = len(correct_answer)
    
    # Similar length words with different starting letters
    potential_distractors = [
        'concept', 'process', 'system', 'method', 'theory',
        'analysis', 'structure', 'function', 'principle', 'approach'
    ]
    
    for distractor in potential_distractors:
        if (abs(len(distractor) - word_length) <= 3 and 
            distractor.lower() != correct_answer.lower() and
            distractor not in context_words):
            distractors.append(distractor)
        
        if len(distractors) >= 3:
            break
    
    # If we need more distractors, use some generic ones
    while len(distractors) < 3:
        generic = ['important', 'different', 'various', 'specific', 'general'][len(distractors)]
        if generic not in distractors:
            distractors.append(generic)
    
    random.shuffle(distractors)
    return distractors[:3]

def generate_short_answer_questions(text, num_questions=2):
    """Generate short answer questions"""
    sentences = sent_tokenize(text)
    questions = []
    
    key_indicators = ['because', 'therefore', 'however', 'although', 'while', 'since']
    
    for sentence in sentences:
        if len(questions) >= num_questions:
            break
            
        lower_sentence = sentence.lower()
        
        # Look for explanatory sentences
        if any(indicator in lower_sentence for indicator in key_indicators):
            # Create a "why" or "how" question
            if 'because' in lower_sentence:
                parts = sentence.split('because')
                if len(parts) > 1:
                    questions.append({
                        'type': 'short_answer',
                        'question': f"Why {parts[0].strip()}?",
                        'correct_answer': parts[1].strip(),
                        'category': 'Comprehension'
                    })
            elif 'therefore' in lower_sentence or 'thus' in lower_sentence:
                parts = sentence.split('therefore')
                if len(parts) > 1:
                    questions.append({
                        'type': 'short_answer',
                        'question': f"What is the result or conclusion?",
                        'correct_answer': parts[1].strip(),
                        'category': 'Analysis'
                    })
    
    return questions

def generate_questions(text):
    """Generate practice questions from text"""
    try:
        mc_questions = generate_multiple_choice_questions(text)
        sa_questions = generate_short_answer_questions(text)
        
        all_questions = mc_questions + sa_questions
        
        # If we don't have enough questions, create some simple ones
        if len(all_questions) < 3:
            sentences = sent_tokenize(text)
            for i, sentence in enumerate(sentences[:3-len(all_questions)]):
                all_questions.append({
                    'type': 'comprehension',
                    'question': f"What is the main idea of this content?",
                    'correct_answer': sentence,
                    'category': 'Basic Comprehension'
                })
        
        return all_questions[:5]  # Return max 5 questions
    
    except Exception as e:
        # Fallback questions
        return [
            {
                'type': 'fallback',
                'question': "What are the key points discussed in this document?",
                'correct_answer': "The document covers various important concepts that should be reviewed carefully.",
                'category': 'General'
            }
        ]