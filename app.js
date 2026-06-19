const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const sourceLang = document.getElementById('source-lang');
const targetLang = document.getElementById('target-lang');
const swapLangsBtn = document.getElementById('swap-langs');
const translateBtn = document.getElementById('translate-btn');
const clearBtn = document.getElementById('clear-btn');
const copyBtn = document.getElementById('copy-btn');
const ttsBtn = document.getElementById('tts-btn');
const copyStatus = document.getElementById('copy-status');
const charCount = document.getElementById('char-count');


const ttsLanguages = {
  'en': 'en-US',
  'es': 'es-ES',
  'fr': 'fr-FR',
  'de': 'de-DE',
  'it': 'it-IT',
  'pt': 'pt-PT',
  'ru': 'ru-RU',
  'zh': 'zh-CN',
  'ja': 'ja-JP',
  'ar': 'ar-SA',
  'hi': 'hi-IN'
};

inputText.addEventListener('input', () => {
  const currentLength = inputText.value.length;
  charCount.textContent = `${currentLength} / 1000`;
  if (currentLength === 0) {
    outputText.value = '';
  }
});

clearBtn.addEventListener('click', () => {
  inputText.value = '';
  outputText.value = '';
  charCount.textContent = '0 / 1000';
  inputText.focus();
});

swapLangsBtn.addEventListener('click', () => {
  const from = sourceLang.value;
  const to = targetLang.value;
  
  if (from === 'autodetect') {
    alert('Please select a specific source language before swapping.');
    return;
  }
  
  sourceLang.value = to;
  targetLang.value = from;
  
  const inputVal = inputText.value;
  const outputVal = outputText.value;
  inputText.value = outputVal;
  outputText.value = inputVal;
  
  charCount.textContent = `${inputText.value.length} / 1000`;
});

async function handleTranslation() {
  const text = inputText.value.trim();
  let from = sourceLang.value;
  const to = targetLang.value;
  
  if (!text) {
    alert('Please enter some text to translate.');
    return;
  }

  translateBtn.disabled = true;
  translateBtn.textContent = 'Translating...';
  outputText.value = 'Translating...';

  if (from === 'autodetect') {
    from = 'auto';
  }

  try {
    const apiUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error('API server error');
    }
    
    const data = await response.json();
    
    if (data && data[0]) {
      const translated = data[0].map(item => item[0]).join('');
      outputText.value = translated;
    } else {
      outputText.value = 'Translation error. Please try again.';
    }
  } catch (error) {
    console.error(error);
    outputText.value = 'Failed to connect to the translation service. Check your internet connection.';
  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = 'Translate';
  }
}

translateBtn.addEventListener('click', handleTranslation);

inputText.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleTranslation();
  }
});

copyBtn.addEventListener('click', async () => {
  const textToCopy = outputText.value;
  if (!textToCopy || textToCopy === 'Translating...') {
    return;
  }
  
  try {
    await navigator.clipboard.writeText(textToCopy);
    copyStatus.style.opacity = '1';
    setTimeout(() => {
      copyStatus.style.opacity = '0';
    }, 2000);
  } catch (err) {
    console.log('failed to copy text: ', err);
  }
});

// speak translated text aloud
ttsBtn.addEventListener('click', () => {
  const speechText = outputText.value;
  const langCode = targetLang.value;
  
  if (!speechText || speechText === 'Translating...') {
    return;
  }
  
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(speechText);
  
  if (ttsLanguages[langCode]) {
    utterance.lang = ttsLanguages[langCode];
  } else {
    utterance.lang = langCode;
  }
  
  window.speechSynthesis.speak(utterance);
});
