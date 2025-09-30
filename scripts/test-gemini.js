// Test script to verify Gemini API integration

const axios = require('axios');

async function testGeminiAPI() {
  const apiKey = process.env.GEMINI_API_KEY;
  const apiUrl =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  if (!apiKey) {
    console.log(
      '❌ No API key found. Set GEMINI_API_KEY environment variable with your Gemini API key.',
    );
    console.log('Get your API key from: https://ai.google.dev/');
    return;
  }

  console.log('🧪 Testing Gemini API integration...');
  console.log('API Key:', apiKey.substring(0, 10) + '...');
  console.log('API URL:', apiUrl);

  try {
    const response = await axios.post(
      apiUrl,
      {
        contents: [
          {
            parts: [
              {
                text: 'Generate professional release notes for a software release based on the following information:\n\nCommits (2):\n- abc123d: feat: add new feature (by John Doe)\n- def456g: fix: resolve bug in authentication (by Jane Smith)\n\nPull Requests (1):\n- #123: Add new authentication feature (by johndoe)\n\nPlease generate concise, professional release notes that:\n1. Group related changes logically\n2. Use clear, user-friendly language\n3. Highlight major features and improvements\n4. Include bug fixes and other improvements\n5. Keep it under 500 words\n6. Do NOT include headers like "## Release Notes" or "## Software Release" - just provide the content\n7. Do NOT start with "---" or any other markdown separators\n\nFormat the response as markdown without any headers or separators.',
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 200,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        params: {
          key: apiKey,
        },
      },
    );

    console.log('✅ Gemini API test successful!');
    console.log('Response:', response.data.candidates[0].content);
  } catch (error) {
    console.log('❌ Gemini API test failed:');
    console.log('Error:', error.message);
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    }
  }
}

testGeminiAPI();
