# MyFoodMatrics

![CI Pipeline](https://github.com/Hari-yen/MyFoodMatrics/actions/workflows/ci.yml/badge.svg)


# MyFoodMatrics (MFM) - Modern Nutrition Tracking Application

MyFoodMatrics is a comprehensive nutrition tracking application that combines AI-powered meal analysis, personalized diet planning, and gamified progress tracking to help users achieve their health goals.

## 🌟 Features

### Core Functionality
- **Multi-modal Food Logging**: Photo OCR, barcode scanning, voice input, and manual entry
- **AI-Powered Analysis**: OpenAI GPT-5 integration for ingredient recognition and nutrition calculation
- **Smart Nutrition Scoring**: Advanced algorithm that grades meals from 0-100 based on nutritional quality
- **Personalized Diet Plans**: Custom meal plans with AI-powered adjustments
- **ChefAI Assistant**: Conversational recipe generation and cooking guidance
- **Progress Visualization**: Interactive charts and progress rings for nutrition tracking

### Advanced Features
- **Gamification System**: XP points, streaks, badges, and achievement levels
- **Health Tracker Integration**: Sync with Fitbit, Apple Health, Google Fit
- **Environmental Impact**: Carbon footprint and water usage tracking
- **Data Export**: CSV and PDF reports for comprehensive nutrition analysis
- **Micronutrient Tracking**: Detailed vitamin and mineral monitoring

## 🚀 Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for fast development and building
- **shadcn/ui** components with Tailwind CSS
- **TanStack Query** for state management and caching
- **Recharts** for data visualization
- **Wouter** for routing

### Backend
- **Node.js** with Express
- **PostgreSQL** database with Drizzle ORM
- **JWT** authentication
- **OpenAI API** integration (GPT-5)
- **Bcrypt** for password hashing

### Infrastructure
- **Neon/Supabase** for PostgreSQL hosting
- **Environment-based configuration**
- **CORS and security middleware**

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (local or hosted)
- OpenAI API key
- Git

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd myfoodmatrics
