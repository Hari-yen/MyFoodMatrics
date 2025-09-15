# MyFoodMatrics (MFM) - Modern Nutrition Tracking Application

## Overview

MyFoodMatrics is a comprehensive nutrition tracking application that combines AI-powered meal analysis, personalized diet planning, and gamified progress tracking. The app uses multi-modal food logging (photo OCR, barcode scanning, voice input, manual entry) with OpenAI GPT-5 integration for ingredient recognition and nutrition calculation. It features a smart nutrition scoring system, personalized diet plans, ChefAI assistant for recipe generation, and gamification elements including XP points, streaks, and badges.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and better development experience
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Components**: shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Data Visualization**: Recharts for interactive charts and progress visualization
- **Mobile-First Design**: Responsive mobile layout with bottom tab navigation

### Backend Architecture
- **Runtime**: Node.js with Express framework for REST API endpoints
- **Database ORM**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **API Structure**: RESTful endpoints organized by feature domains (users, meals, diet plans, etc.)
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes

### Database Design
- **Primary Database**: PostgreSQL with comprehensive schema including:
  - Users table with profile information, dietary preferences, and gamification data
  - Meal logs with detailed nutrition tracking
  - Diet plans for personalized meal planning
  - Daily nutrition aggregation tables
  - Events system for activity tracking
  - Shopping lists and activity logs
- **Schema Management**: Drizzle migrations for version-controlled database changes
- **Relationships**: Well-defined foreign key relationships between entities

### Authentication & Authorization
- **Strategy**: JWT tokens stored in localStorage for client authentication
- **Password Security**: Bcrypt hashing with salt rounds for secure password storage
- **Session Management**: Token-based authentication with automatic refresh capabilities
- **User Management**: Comprehensive user profiles with onboarding flow

### AI Integration Architecture
- **Primary AI Service**: OpenAI GPT-5 for multiple use cases:
  - Food photo analysis and ingredient recognition
  - Nutrition calculation and scoring
  - ChefAI conversational assistant for recipe generation
  - Meal recommendation system
- **Image Processing**: Base64 image encoding for photo analysis
- **Nutrition Scoring**: Custom algorithm combining AI analysis with nutritional guidelines

### Gamification System
- **XP System**: Experience points awarded based on meal logging and nutrition scores
- **Streak Tracking**: Daily logging streaks with longest streak records
- **Badge System**: Achievement badges for various milestones and behaviors
- **Progress Visualization**: Progress rings and charts for visual feedback

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for Neon hosting
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Headless UI components for accessibility
- **recharts**: Chart library for data visualization

### Authentication & Security
- **jsonwebtoken**: JWT token generation and verification
- **bcryptjs**: Password hashing and comparison
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used)

### AI & External Services
- **OpenAI API**: Primary AI service for food analysis and chat functionality
- **Planned Integrations**:
  - OpenFoodFacts API for food database
  - USDA API for nutrition data
  - Health tracker APIs (Fitbit, Apple Health, Google Fit)

### UI & Styling
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Dynamic class name generation
- **clsx**: Conditional class name utility
- **tailwind-merge**: Tailwind class merging utility

### Development Tools
- **TypeScript**: Static type checking
- **Vite**: Build tool and development server
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production

### Hosting & Deployment
- **Database**: Neon or Supabase for managed PostgreSQL
- **Environment Variables**: DATABASE_URL, OpenAI API keys
- **File Organization**: Shared schema between client and server for type consistency