# Overview

This is a React-based single-page application (SPA) designed as a chat widget interface that integrates directly with Chatwoot. The application features a simple login screen with hardcoded credentials followed by a full-featured chat interface for customer support interactions. Built with modern React, TypeScript, and styled with Tailwind CSS using shadcn/ui components, the app provides a streamlined chat experience with real-time messaging capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18 SPA**: Single-page application with functional components and hooks
- **TypeScript**: Full type safety throughout the application
- **State Management**: React hooks (useState, useEffect) with custom hooks for business logic
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for development and production builds

## Backend Architecture
- **Express.js Server**: Node.js server with Express framework
- **Database**: PostgreSQL with Drizzle ORM for schema management
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Storage**: In-memory storage with plans for database persistence
- **API Structure**: RESTful endpoints with /api prefix

## Authentication & Authorization
- **Simple Hardcoded Auth**: Fixed credentials (admin/Lendario2025) for quick access
- **Client-side Session**: Login state managed in React component state
- **No JWT/Complex Auth**: Simplified authentication flow for demo purposes

## Chat Integration
- **Chatwoot API Integration**: Direct REST API calls to external Chatwoot instance
- **Real-time Updates**: Polling mechanism (3-second intervals) for message updates
- **Session Persistence**: localStorage for maintaining chat sessions across page reloads
- **Message Handling**: Bidirectional messaging with proper message threading

## Component Structure
- **Login Component**: Simple form with hardcoded credential validation
- **ChatWidget**: Main chat interface with message display and input
- **FloatingChatButton**: Minimized chat state with notification badges
- **UI Components**: Extensive shadcn/ui component library for consistent design

## External Dependencies

### Third-party Services
- **Chatwoot Platform**: Customer support chat platform at admin-sdr.lendario.ai
- **Neon Database**: Serverless PostgreSQL hosting for data persistence

### Key Libraries
- **React Query (@tanstack/react-query)**: Server state management and caching
- **Radix UI**: Accessible component primitives for the UI system
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL support
- **Class Variance Authority (CVA)**: Utility for creating variant-based component APIs
- **Date-fns**: Date manipulation and formatting utilities

### Development Tools
- **Vite**: Fast build tool and development server
- **ESBuild**: JavaScript bundler for production builds
- **TypeScript**: Static type checking and improved developer experience
- **Tailwind CSS**: Utility-first CSS framework for styling

### Configuration Files
- **components.json**: shadcn/ui configuration with New York style preset
- **drizzle.config.ts**: Database schema and migration configuration
- **tailwind.config.ts**: Tailwind customization with CSS custom properties
- **vite.config.ts**: Build tool configuration with Replit-specific plugins