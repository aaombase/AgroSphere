# Environment Variables Setup

This project requires several API keys and credentials to function properly. Follow these steps to set up your environment.

## Required Environment Variables

Create a `.env` file in the root directory with the following variables:

```bash
# OpenWeather API Key
# Get your key from: https://openweathermap.org/api
OPENWHEATHER_API_KEY=your_openweather_api_key_here

# Groq API Key
# Get your key from: https://console.groq.com
GROQ_API_KEY=your_groq_api_key_here

# Qdrant Cloud Configuration
# Get your credentials from: https://cloud.qdrant.io
QDRANT_URL=your_qdrant_url_here
QDRANT_API_KEY=your_qdrant_api_key_here
```

## Setup Instructions

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Open `.env` and replace the placeholder values with your actual API keys

3. Never commit the `.env` file to git (it's already in `.gitignore`)

## Getting API Keys

### OpenWeather API

1. Visit https://openweathermap.org/api
2. Sign up for a free account
3. Navigate to API keys section
4. Copy your API key

### Groq API

1. Visit https://console.groq.com
2. Sign up or log in
3. Navigate to API Keys
4. Create a new API key
5. Copy the key (it won't be shown again)

### Qdrant Cloud

1. Visit https://cloud.qdrant.io
2. Create a free account
3. Create a new cluster
4. Copy the cluster URL and API key from the dashboard

## Security Notes

- Never share your `.env` file or commit it to version control
- Rotate your API keys regularly
- Use different keys for development and production
- If you accidentally expose a key, revoke it immediately and generate a new one

## Troubleshooting

If you get errors about missing environment variables:

1. Ensure `.env` file exists in the project root
2. Check that all required variables are set
3. Restart your application after updating `.env`
4. Verify there are no typos in variable names
