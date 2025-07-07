# DebateStake - AI-Powered Debate Platform

## Project Overview
An advanced AI-powered debate platform that facilitates structured discussions between participants with monetary stakes tied to argument truthfulness and clarity. Features AI fact-checking, live streaming capabilities, and comprehensive moderation tools.

## Recent Changes (January 2025)
- ✅ **Jan 7**: Fixed nested anchor tag issues in Header and Home components by replacing with div/onClick navigation
- ✅ **Jan 7**: Created comprehensive admin interface with fully functional DebatesTab and UsersTab components  
- ✅ **Jan 7**: Fixed type errors in components with proper null checks and type safety
- ✅ **Jan 7**: Added sortable tables for debates and users management with search functionality
- ✅ **Jan 7**: Created comprehensive README.md with full project documentation

## Project Architecture

### Frontend Stack
- React 18 with TypeScript
- Vite for development and building
- Tailwind CSS with shadcn/ui components
- TanStack Query for state management
- Wouter for lightweight routing

### Backend Stack  
- Express.js with TypeScript
- In-memory storage (MemStorage) for rapid prototyping
- WebSocket support for real-time features
- Multer for file uploads

### AI Integration
- **Anthropic Claude 4.0** (migrated from OpenAI) for content analysis
- Real-time argument verification and fact-checking
- Citation credibility assessment
- Automated content moderation

### Payment Processing
- Stripe integration for monetary stakes
- Balance and reputation tracking
- Reward distribution based on AI verification

### Live Streaming
- WebRTC for peer-to-peer video communication
- Socket.io for real-time signaling
- AI transcription and recording capabilities

## Key Features Implemented
1. **Multi-AI Moderation System** - Anthropic Claude for argument analysis
2. **Monetary Stakes System** - Stripe payment integration with balance tracking
3. **Live Debate Streaming** - WebRTC video with AI transcription
4. **Comprehensive Admin Interface** - User/debate management with moderation queue
5. **Real-time Updates** - WebSocket connections for live features

## User Preferences
- Use simple, everyday language in communications
- Focus on actions rather than repetitive status updates
- Prioritize comprehensive solutions over incremental changes
- Document all major architectural decisions and changes

## Development Guidelines
- Use in-memory storage unless database explicitly requested
- Follow TypeScript best practices throughout
- Implement proper error handling and type safety
- Use shadcn/ui components for consistent UI
- Parallelize tool calls for efficiency

## Environment Requirements
- ANTHROPIC_API_KEY (required for AI features)
- STRIPE_SECRET_KEY & VITE_STRIPE_PUBLIC_KEY (for payment processing)
- Node.js 18+ for development

## Current Status
The platform is fully functional with all core features implemented. The application includes debate creation/management, AI-powered argument verification, live streaming capabilities, payment processing, and a comprehensive admin interface. All major React component errors have been resolved and the UI is working properly.