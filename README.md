# StepwiseAI

A web application with Google OAuth authentication for goal tracking and AI assistance.

## Setup Instructions

1. Clone the repository:
   ```
   git clone https://github.com/nisargdolasiya/Stepwise-AI.git
   ```

2. Create an `.env` file with your Google Client ID:
   ```
   GOOGLE_CLIENT_ID=your-google-client-id-here
   REDIRECT_URL=index.html
   LOGIN_URL=login.html
   ```

3. Create an `env-config.js` file:
   ```javascript
   window.ENV_VARS = {
     GOOGLE_CLIENT_ID: 'your-google-client-id-here',
     REDIRECT_URL: 'index.html',
     LOGIN_URL: 'login.html'
   };
   ```

4. Serve the application using any local web server.

## Security Notes

- Never commit `.env` or `env-config.js` files to version control
- Both files are in `.gitignore` to prevent accidental commits

## Backend Integration

The frontend stores authentication data in localStorage:
- `localStorage.getItem('stepwise_auth_token')` - Google OAuth token
- `localStorage.getItem('stepwise_user')` - User information


npm install -g http-server
http-server . -p 8080 --cors