# Bookgram Frontend

Bookgram is a personal library for readers to catalogue books, track reading progress, and rediscover their collection. This repository contains the Next.js frontend for the Bookgram application.

> The application is split into two repositories. The API is available in the [Bookgram backend repository](https://github.com/shivanijwork/bookgram-backend).

## Design Vision

We wanted Bookgram to feel less like a database and more like stepping into a dreamy, personal wooden library. The interface draws inspiration from warm reading rooms, vintage book covers, softly lit corners, and rows of books resting on wooden shelves.

Books are presented as part of a visual bookcase rather than a conventional dashboard grid. Warm browns, muted cream tones, tactile details, and gentle language help the experience feel quiet, nostalgic, and personal. The goal is to give every reader the feeling that this is their own little library—a cozy place where their inner book nerd can feel at home.

## Features

- Account registration, login, and logout
- Authenticated, user-specific library
- Add, view, edit, and remove books
- Track books as **To Be Read**, **Reading**, or **Read**
- Filter by status, genre, or tag
- Search by title or author
- Sort and paginate the collection
- Collection summary with total and per-status counts
- Optional rating, notes, tags, and cover URL
- Cropped book-spine image previews
- Responsive bookshelf-inspired interface
- Loading, empty, validation, and API error states

## Tech Stack

- [Next.js](https://nextjs.org/) using the Pages Router
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/) and handcrafted CSS
- [React Icons](https://react-icons.github.io/react-icons/)
- Native Fetch API for backend communication

## Project Structure

```text
src/
├── components/
│   ├── auth/       # Authentication forms and protected-route UI
│   ├── books/      # Collection, cards, forms, covers, and image cropper
│   └── common/     # Layout, navigation, and footer
├── context/        # Authentication state
├── hooks/          # Collection fetching and mutations
├── lib/            # API client and token helpers
├── pages/          # Next.js routes
└── styles/         # Global and component styles
```

## Prerequisites

- Node.js 20 or newer
- npm
- A running instance of the [Bookgram backend](https://github.com/shivanijwork/bookgram-backend)

## Local Setup

1. Clone and enter the repository:

   ```bash
   git clone https://github.com/shivanijwork/bookgram-frontend.git
   cd bookgram-frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create the local environment file:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell, use:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Set the backend URL in `.env.local`:

   ```env
   BACKEND_URL=http://localhost:5000
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `BACKEND_URL` | Yes | Server-side address of the backend. A trailing slash or `/api` is accepted. |

The browser sends requests to `/api`. Next.js rewrites those requests to `BACKEND_URL`, so the backend address does not need to be exposed in client-side JavaScript.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

## Main Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/signup` | Create an account |
| `/login` | Log in |
| `/library` | View and filter the full collection |
| `/tbr` | View books marked To Be Read |
| `/reading` | View books currently being read |
| `/add-book` | Add a book |
| `/books/[id]` | View book details |
| `/books/[id]/edit` | Edit a book |

Library and book-management pages require an authenticated session. The API remains the source of truth for authorization and ownership checks.

## Production Deployment

The frontend can be deployed to Vercel:

1. Import this repository into Vercel.
2. Set `BACKEND_URL` to the deployed backend origin, for example `https://api.example.com`.
3. Deploy the project.
4. Add the deployed frontend origin to the backend's `FRONTEND_URL` environment variable.

Before submission, add the deployed URL here:

- **Live application:** Not deployed yet
- **Backend repository:** https://github.com/shivanijwork/bookgram-backend

## Verification

Run the following before opening a pull request or deploying:

```bash
npm run lint
npm run build
```

## Authentication Note

The backend issues a signed JWT after registration or login. The frontend includes that token as a Bearer token in authenticated API requests and clears the local session when the API returns `401 Unauthorized`.

## License

This project was created as a technical assignment for Thumbstack.
