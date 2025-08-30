# 📝 Perspective Journal

A beautiful, modern journaling application built with Next.js 14, featuring mood tracking, streak building, and insightful analytics.

![Perspective Journal](https://img.shields.io/badge/Next.js-15.5.2-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-blue) ![Prisma](https://img.shields.io/badge/Prisma-6.15.0-green) ![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4.0-38B2AC)

## 🌟 Overview

Perspective Journal is a comprehensive journaling platform that helps users capture their thoughts, track their emotional well-being, and build consistent writing habits. The application combines modern web technologies with thoughtful UX design to create an intuitive journaling experience.

### ✨ Key Features

- **📝 Rich Journaling**: Clean, distraction-free writing interface with optional titles
- **😊 Mood Tracking**: Interactive 1-10 mood scale with emoji feedback
- **🔥 Streak Building**: Automatic streak calculation and celebration system
- **📊 Insights Dashboard**: Comprehensive analytics and patterns visualization
- **🔍 Smart Search**: Full-text search across all journal entries
- **📱 Responsive Design**: Seamless experience on desktop and mobile
- **🔒 Secure Authentication**: Email/password authentication with session management
- **💾 Auto-save**: Never lose your work with automatic draft saving

## 🏗️ Technology Stack

### Frontend

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library

### Backend & Database

- **NextAuth.js** - Authentication framework
- **Prisma ORM** - Database toolkit and query builder
- **SQLite** - Lightweight, file-based database

### Development Tools

- **ESLint** - Code linting and formatting
- **Turbopack** - Fast bundler for development

## 📁 Project Structure

```
perspective-journal/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── auth/register/route.ts
│   │   │   ├── entries/route.ts
│   │   │   └── streaks/route.ts
│   │   ├── dashboard/page.tsx
│   │   ├── write/page.tsx
│   │   ├── entries/page.tsx
│   │   ├── insights/page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx          # Landing page
│   │   └── globals.css
│   ├── components/            # Reusable React components
│   │   ├── ui/               # UI primitive components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Input.tsx
│   │   ├── AuthForm.tsx
│   │   ├── Navigation.tsx
│   │   ├── EntryCard.tsx
│   │   ├── StreakCounter.tsx
│   │   ├── MoodSelector.tsx
│   │   ├── QuoteOfTheDay.tsx
│   │   └── providers.tsx
│   ├── lib/                   # Utility functions and configurations
│   │   ├── prisma.ts         # Database client
│   │   ├── auth.ts           # NextAuth configuration
│   │   └── utils.ts          # Helper functions
│   ├── types/                # TypeScript type definitions
│   │   └── index.ts
│   └── hooks/                # Custom React hooks
│       ├── useDebounce.ts
│       └── useToast.ts
├── prisma/
│   └── schema.prisma         # Database schema
├── .env                      # Environment variables
└── package.json
```

## 🗄️ Database Schema

The application uses three main models:

### User Model

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  password  String
  timezone  String   @default("America/New_York")
  createdAt DateTime @default(now())
  entries   Entry[]
  streak    Streak?
}
```

### Entry Model

```prisma
model Entry {
  id        String   @id @default(cuid())
  title     String?
  content   String
  mood      Int      @default(5)
  createdAt DateTime @default(now())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Streak Model

```prisma
model Streak {
  id            String   @id @default(cuid())
  currentStreak Int      @default(0)
  longestStreak Int      @default(0)
  lastEntry     DateTime?
  userId        String   @unique
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/[...nextauth]` - NextAuth.js handler
- `POST /api/auth/register` - User registration

### Entries Management

- `GET /api/entries` - Fetch user's entries with pagination and search
- `POST /api/entries` - Create new journal entry
- `PUT /api/entries/[id]` - Update existing entry
- `DELETE /api/entries/[id]` - Delete entry

### Streaks

- `GET /api/streaks` - Get current user streak data
- `POST /api/streaks` - Calculate and update streak

## 🔄 Application Workflow

### 1. User Authentication Flow

```mermaid
graph TD
    A[User visits /] --> B{User authenticated?}
    B -->|No| C[Show AuthForm]
    B -->|Yes| D[Redirect to /dashboard]
    C --> E[User chooses Sign In/Sign Up]
    E --> F[NextAuth handles authentication]
    F --> G[Success: Redirect to /dashboard]
    F --> H[Failure: Show error message]
```

### 2. Entry Creation Workflow

```mermaid
graph TD
    A[User clicks 'Write Entry'] --> B[Navigate to /write]
    B --> C[User fills form]
    C --> D[Form validation]
    D --> E{Valid?}
    E -->|No| F[Show validation errors]
    E -->|Yes| G[POST to /api/entries]
    G --> H[Database saves entry]
    H --> I[Update user streak]
    I --> J[Success: Redirect to /dashboard]
    J --> K[Show success message]
```

### 3. Streak Calculation Logic

The streak calculation follows these rules:

1. **Entry Creation**: When a user creates an entry
2. **Date Check**: Compare entry date with last entry date
3. **Consecutive Days**: If entry is within 24 hours of last entry, increment streak
4. **Gap Reset**: If gap > 24 hours, reset current streak to 1
5. **Record Update**: Update longest streak if current > longest

```typescript
// Streak calculation pseudocode
function updateStreak(userId: string) {
  const entries = getUserEntriesSortedByDate(userId);
  let currentStreak = 0;
  let lastDate = null;

  for (const entry of entries) {
    const entryDate = new Date(entry.createdAt).toDateString();

    if (lastDate === null) {
      currentStreak = 1;
    } else if (isConsecutiveDay(lastDate, entryDate)) {
      currentStreak++;
    } else {
      currentStreak = 1;
    }

    lastDate = entryDate;
  }

  updateStreakRecord(userId, currentStreak);
}
```

### 4. Mood Tracking System

- **Scale**: 1-10 integer scale
- **Display**: Emoji representation for each mood level
- **Analytics**: Average mood calculation across all entries
- **Distribution**: Frequency analysis of mood patterns

```typescript
const moodEmojis = {
  1: "😢",
  2: "😞",
  3: "😕",
  4: "😐",
  5: "🙂",
  6: "😊",
  7: "😄",
  8: "😃",
  9: "🤩",
  10: "🥰",
};
```

### 5. Search and Pagination

```typescript
// Search implementation
const searchEntries = async (query: string, page: number, limit: number) => {
  return prisma.entry.findMany({
    where: {
      userId: session.user.id,
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { content: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * limit,
    take: limit,
  });
};
```

## 🎨 Frontend Architecture

### Component Hierarchy

```
App (layout.tsx)
├── Providers (SessionProvider)
├── Navigation
└── Pages
    ├── LandingPage (/)
    ├── Dashboard (/dashboard)
    │   ├── Stats Cards
    │   ├── Recent Entries
    │   └── Quick Actions
    ├── WritePage (/write)
    │   └── EntryForm
    ├── EntriesPage (/entries)
    │   ├── SearchBar
    │   ├── EntryList
    │   └── Pagination
    └── InsightsPage (/insights)
        ├── Stats Overview
        └── Mood Distribution
```

### State Management

- **Server State**: NextAuth.js for authentication
- **Client State**: React useState for form data and UI state
- **Data Fetching**: Native fetch API with async/await
- **Error Handling**: Try-catch blocks with user feedback

### Styling Approach

- **Utility Classes**: Tailwind CSS for consistent styling
- **Component Classes**: Custom CSS classes for reusability
- **Responsive Design**: Mobile-first approach
- **Dark Mode Ready**: CSS variables for theme switching

## 🚀 Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd perspective-journal
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:

   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   ```
   http://localhost:3000
   ```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npx prisma studio` - Open Prisma Studio for database management

## 📱 User Experience Flow

### New User Journey

1. **Landing**: User arrives at clean landing page
2. **Registration**: Simple form to create account
3. **Welcome**: Redirected to dashboard with onboarding hints
4. **First Entry**: Guided to write first journal entry
5. **Exploration**: Discover features through natural usage

### Daily Usage Pattern

1. **Sign In**: Quick authentication
2. **Dashboard**: Overview of recent activity and stats
3. **Writing**: Dedicated writing interface with mood tracking
4. **Review**: Browse past entries with search
5. **Insights**: Analyze writing patterns and progress

### Power User Features

1. **Advanced Search**: Full-text search with filters
2. **Analytics**: Detailed mood and activity insights
3. **Streak Tracking**: Visual progress and achievements
4. **Export**: Data portability (future feature)

## 🔧 Key Technical Decisions

### Database Choice

- **SQLite**: Simple, file-based database for development
- **Prisma ORM**: Type-safe database access with migrations
- **Easy Deployment**: No external database required

### Authentication Strategy

- **NextAuth.js**: Comprehensive auth solution
- **Credentials Provider**: Email/password authentication
- **Session Management**: JWT-based sessions

### UI Framework

- **Tailwind CSS**: Utility-first CSS for rapid development
- **Custom Components**: Reusable design system
- **Responsive Design**: Mobile-first approach

### State Management

- **React Hooks**: Built-in state management
- **Server Components**: Where possible for performance
- **Optimistic Updates**: Better user experience

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect Repository**

   ```bash
   # Vercel will automatically detect Next.js
   ```

2. **Environment Variables**

   - Set `DATABASE_URL` to a cloud database (e.g., PlanetScale)
   - Configure `NEXTAUTH_SECRET` and `NEXTAUTH_URL`

3. **Database Migration**
   ```bash
   npx prisma db push
   ```

### Alternative Deployment

For other platforms, ensure:

- Node.js runtime support
- Environment variable configuration
- Database connectivity
- Build command: `npm run build`
- Start command: `npm start`

## 🧪 Testing Strategy

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Entry creation with mood tracking
- [ ] Streak calculation accuracy
- [ ] Search functionality
- [ ] Pagination behavior
- [ ] Mobile responsiveness
- [ ] Error handling

### Performance Considerations

- **Bundle Size**: Tree shaking and code splitting
- **Database Queries**: Optimized with proper indexing
- **Image Optimization**: Next.js Image component
- **Caching**: Static generation where appropriate

## 🔮 Future Enhancements

### Planned Features

- **Rich Text Editor**: Enhanced formatting options
- **Tags and Categories**: Entry organization
- **Data Export**: JSON/CSV export functionality
- **Reminders**: Daily writing notifications
- **Themes**: Multiple UI themes
- **Collaboration**: Shared journals (premium)

### Technical Improvements

- **Database Migration**: PostgreSQL for production
- **Caching Layer**: Redis for session storage
- **CDN Integration**: Asset optimization
- **Monitoring**: Error tracking and analytics

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For questions or support:

- Create an issue in the repository
- Check the documentation
- Review existing issues and solutions

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
