# Unified Gatepass App

This is a separate Expo application that combines the Student, Caretaker, and Warden experiences without changing the existing mobile apps.

## Setup

1. Copy `.env.example` to `.env` and provide the backend URL.
2. Install dependencies with `npm install`.
3. Run the app with `npm run start`.

## Login behaviour

The app posts an email and password to the existing `POST /auth/login` endpoint without a role. The backend resolves the stored role and returns it with the session tokens. Students open the pass experience; Caretakers and Wardens open their respective dashboards.

The legacy apps continue posting their role to the same endpoint and retain their existing behaviour.
