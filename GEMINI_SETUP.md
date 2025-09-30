# 🚀 Gemini API Setup Guide

The Release PR Creator action uses **Google Gemini API** for generating release notes. Gemini offers a more generous free tier and excellent performance.

## 🔑 Getting Your Gemini API Key

### Step 1: Visit Google AI Studio
1. Go to [https://ai.google.dev/](https://ai.google.dev/)
2. Sign in with your Google account
3. Click "Get API Key" or "Create API Key"

### Step 2: Create API Key
1. Click "Create API Key"
2. Choose "Create API key in new project" (recommended)
3. Copy the generated API key

### Step 3: Set Up Environment Variable
```bash
export GEMINI_API_KEY="your-gemini-api-key-here"
```

## 🧪 Testing the Integration

### Quick Test
```bash
# Test Gemini API directly
node scripts/test-gemini.js
```

### Full Action Test
```bash
# Test the complete action with Gemini
./scripts/test-simple-real.sh https://github.com/Carrier-1/platform production master
```

## 📊 Gemini API Benefits

- **Free Tier**: 15 requests per minute, 1 million tokens per day
- **Fast Response**: Optimized for quick generation
- **High Quality**: Excellent at generating professional release notes
- **No Credit Card**: Free tier doesn't require payment information

## 🔧 Configuration

The action is configured to use:
- **Model**: `gemini-2.5-flash` (fast and efficient)
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`
- **Temperature**: 0.7 (balanced creativity)
- **Max Tokens**: 1000 (sufficient for release notes)

## 🚨 Troubleshooting

### Common Issues

1. **"API key not found"**
   - Make sure you've set `export GEMINI_API_KEY="your-key"`
   - Verify the key is correct (starts with `AIza...`)

2. **"Rate limit exceeded"**
   - Wait a few minutes and try again
   - Gemini has generous limits, but they do exist

3. **"Invalid API key"**
   - Double-check the key from Google AI Studio
   - Make sure there are no extra spaces or characters

### Getting Help

- [Gemini API Documentation](https://ai.google.dev/docs)
- [Google AI Studio](https://ai.google.dev/)
- [GitHub Issues](https://github.com/your-username/release-pr-creator/issues)

## 🎯 Next Steps

1. Get your Gemini API key
2. Test the integration
3. Deploy to your repositories
4. Enjoy AI-generated release notes! 🎉
