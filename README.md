# LeadTrackr - Leads Management System

A modern Leads Management System built with React, Vite, TailwindCSS, and Firebase.

## Features

- **Authentication**: Secure login and registration using Firebase Auth.
- **Leads Management**: Create, read, update, and delete leads.
- **Filtering & Search**: Filter leads by status and search by name/email/company.
- **Follow-up Reminders**: Visual indicators for leads with upcoming follow-ups (next 3 days).
- **Responsive Design**: Fully responsive UI optimized for desktop and mobile.
- **Dark Mode**: Supports system preference for dark mode.

## Tech Stack

- **Frontend**: React (Vite)
- **Styling**: TailwindCSS v3
- **Backend**: Firebase (Auth, Firestore)
- **Routing**: React Router DOM v6
- **Date Handling**: date-fns

## Prerequisites

- Node.js (v16 or higher)
- A Firebase project with Authentication (Email/Password) and Firestore enabled.

## Setup Instructions

1.  **Clone the repository** (or unzip the project).
    ```bash
    cd lead-trackr-test
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Firebase**:
    - Rename `.env.example` to `.env`.
    - Fill in your Firebase configuration values in `.env`:
      ```env
      VITE_FIREBASE_API_KEY=your_api_key
      VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
      VITE_FIREBASE_PROJECT_ID=your_project_id
      ...
      ```
    - Ensure your Firestore Security Rules allow read/write for authenticated users:
      ```
      rules_version = '2';
      service cloud.firestore {
        match /databases/{database}/documents {
          match /leads/{leadId} {
            allow read, write: if request.auth != null;
          }
        }
      }
      ```

4.  **Run the application**:
    ```bash
    npm run dev
    ```

5.  Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

- `src/components`: Reusable UI components (Navbar, Modal, etc.)
- `src/pages`: Application pages (Login, Register, LeadsList)
- `src/hooks`: Custom React hooks (useLeads)
- `src/services`: Firebase service functions (auth, leads)
- `src/context`: React Context providers (AuthContext)

## Usage

1.  **Sign Up**: Create a new account.
2.  **Dashboard**: You will be redirected to the Leads dashboard.
3.  **Add Lead**: Click "Add Lead" to input lead details.
4.  **Manage**: Edit or delete leads. Filter by status or search.
5.  **Follow-ups**: Leads with follow-up dates within the next 3 days are highlighted at the top.

## Troubleshooting

- **"The query requires an index" Error**: If you see this error when adding/viewing leads, simply **click the link provided in the error message**. This will open the Firebase Console and automatically create the required composite index for sorting leads by date. Wait a few minutes for the index to build.
