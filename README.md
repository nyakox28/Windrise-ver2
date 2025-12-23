# Windrise - Visual Bookmark Service

A visual bookmark service with OGP image previews, folder organization, and customizable colors.

## Features

### Bookmark Management
- Add bookmarks by entering a URL
- Click the + button in the top right to open the bookmark creation modal
- Modal includes: URL input, memo input, delete button, and color selection

### Bookmark Tab
- Displays OGP images for bookmarked websites (falls back to first large image if OGP is not available)
- Shows the first 15 characters of your memo below the image
- Customizable background color for the memo area
- Default colors: Red, Yellow, Green, Yellow-Green, Blue, Cyan, Purple, Brown
- Custom RGB color selection with the ability to save as default colors
- Delete and color selection buttons below each bookmark

### Trash Tab
- Stores deleted bookmarks for 30 days
- Automatic deletion after 30 days
- Individual or bulk selection of bookmarks
- Restore or permanently delete selected bookmarks

### Additional Features
- User authentication (login/register)
- User data persistence with Firebase
- Folder organization for bookmarks

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Authentication + Firestore)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Firebase project

### Installation

1. Clone the repository:
```bash
git clone https://github.com/nyakox28/Windrise-ver2.git
cd Windrise-ver2
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file with your Firebase configuration:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication with Email/Password provider
3. Create a Firestore database
4. Add the following Firestore indexes:
   - Collection: `bookmarks`
     - Fields: `userId` (Ascending), `deletedAt` (Ascending), `createdAt` (Descending)
     - Fields: `userId` (Ascending), `deletedAt` (Descending)
   - Collection: `folders`
     - Fields: `userId` (Ascending), `createdAt` (Ascending)

## License

MIT
