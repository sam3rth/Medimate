(async () => {
  const path = require('path');
  const gemini = require(path.resolve(__dirname, '..', 'src', 'lib', 'ai', 'gemini')); // adjust path
  try {
    const result = await gemini.generateGeminiJson({
      prompt: 'Summarize the health benefits of walking.',
      severity: 'LOW',
    });
    console.log('Gemini result:', result);
  } catch (e) {
    console.error('Gemini error:', e);
  }
})();