# Grocery List App

A collaborative grocery list application built with React and Firebase.

## Features

- Create new grocery lists
- Add, remove, and mark items as completed
- Share lists via unique URLs
- Real-time collaboration
- Mobile-friendly interface

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a Firebase project and add your configuration to `.env`:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Testing

Run tests:
```bash
npm test
```

Run tests in CI mode:
```bash
npm run test:ci
```

## Building

Build for production:
```bash
npm run build
```
