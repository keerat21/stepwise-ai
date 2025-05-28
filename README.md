# StepwiseAI

A web application with Google OAuth authentication for goal tracking and AI-powered assistance.

## Overview

StepwiseAI provides a sleek interface for users to track and manage their goals with AI assistance. The application features Google Sign-In authentication for a seamless user experience.

## Project Structure

- `index.html` - Main application interface
- `login.html` - Authentication page with Google Sign-In
- `auth.js` - Authentication logic and user session management
- `script.js` - Main application logic
- `styles.css` - Application styling

## Setup Instructions

### Prerequisites

- Google OAuth Client ID (for authentication)
- Web server (local or hosted)

### Configuration

1. Clone the repository:
   ```
   git clone https://github.com/nisargdolasiya/Stepwise-AI.git
   cd Stepwise-AI
   ```

2. Create an `.env` file in the root directory with the following content:
   ```
   # Google OAuth Configuration
   GOOGLE_CLIENT_ID=your-google-client-id-here

   # Application Settings
   REDIRECT_URL=index.html
   LOGIN_URL=login.html
   ```

3. Create an `env-config.js` file in the root directory:
   ```javascript
   /**
    * Environment variables configuration for StepwiseAI frontend
    */
   window.ENV_VARS = {
     GOOGLE_CLIENT_ID: 'your-google-client-id-here',
     REDIRECT_URL: 'index.html',
     LOGIN_URL: 'login.html'
   };
   ```

4. Replace `your-google-client-id-here` with your actual Google OAuth Client ID from the [Google Cloud Console](https://console.cloud.google.com/).

### Running Locally

Serve the application using any local server. For example:

- Using Python:
  ```
  python -m http.server 8000
  ```

- Using Node.js (with http-server):
  ```
  npx http-server
  ```

Then open your browser and navigate to `http://localhost:8000` (or the appropriate port).

## Authentication Flow

1. User visits the application and is redirected to `login.html` if not authenticated
2. User signs in with Google
3. Authentication token is stored in localStorage
4. User is redirected to the main application
5. Frontend can pass the token to backend APIs for verification

## Backend Integration

1. The frontend stores the Google OAuth token in localStorage
2. Tokens can be retrieved from `localStorage.getItem('stepwise_auth_token')`
3. Backend should validate tokens using Google's OAuth API
4. User info is stored in `localStorage.getItem('stepwise_user')` as JSON

## Security Notes

- Never commit `.env` or `env-config.js` files to version control
- These files are added to `.gitignore` to prevent accidental commits
- In production, consider using server-side rendering or a build process to inject environment variables securely


