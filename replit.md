# Smart Workforce AI Application

## Overview

Smart Workforce AI is a full-stack web application built with React and Node.js, designed to manage employee scheduling, leave requests, and performance analytics. The application features role-based access control with separate dashboards for administrators and employees, along with an AI-powered chatbot for administrative tasks.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: Shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: React Context for authentication, TanStack Query for server state
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **Authentication**: JWT tokens with bcryptjs for password hashing
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful endpoints with role-based middleware

## Key Components

### Authentication System
- JWT-based authentication with 24-hour token expiration
- Role-based access control (admin/employee)
- Password hashing using bcryptjs
- Protected routes with middleware validation

### Database Schema
- **Users**: Employee profiles with role-based permissions
- **Shifts**: Scheduling system with status tracking and location support
- **Leave Requests**: Approval workflow with status management
- **Performance Logs**: Employee performance tracking
- **Chat Commands**: AI chatbot command history

### AI Chatbot Service
- Rule-based natural language processing
- Predefined commands for common administrative tasks
- Context-aware responses for schedule management and leave approvals
- Admin-only feature integrated into the dashboard

### Scheduling System
- Automated weekly schedule generation
- Manual shift creation and management
- Location-based scheduling (office/remote)
- Conflict detection with leave requests

## Data Flow

1. **Authentication Flow**: User login → JWT token generation → Token validation on protected routes
2. **Schedule Management**: Admin creates/generates schedules → Employee views assignments → Performance tracking
3. **Leave Request Workflow**: Employee submits request → Admin reviews → Approval/rejection → Schedule updates
4. **AI Chatbot Interaction**: Admin command input → NLP processing → Database queries → Formatted response

## External Dependencies

### Production Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/react-***: Accessible UI component primitives
- **drizzle-orm**: Type-safe database ORM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT token management
- **recharts**: Chart rendering

### Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety and development experience
- **Tailwind CSS**: Utility-first styling
- **Drizzle Kit**: Database migrations and schema management

## Deployment Strategy

### Build Process
- Frontend: Vite builds React app to `dist/public`
- Backend: ESBuild bundles Node.js server to `dist/index.js`
- Database: Drizzle migrations applied via `db:push` command

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string (required)
- `JWT_SECRET`: Token signing secret (defaults to development key)
- `NODE_ENV`: Environment mode (development/production)

### Development Workflow
- `npm run dev`: Starts development server with hot reload
- `npm run build`: Production build for both frontend and backend
- `npm start`: Runs production server
- `npm run db:push`: Applies database schema changes

## Changelog

```
Changelog:
- June 29, 2025. Initial setup
- June 29, 2025. Enhanced with real-time data integration:
  • Added database seeding functionality with sample users, shifts, leave requests, and performance logs
  • Replaced all hardcoded values with dynamic data from PostgreSQL database
  • Implemented performance analytics API endpoint with department breakdowns
  • Updated Dashboard and Analytics components to use live data instead of static values
  • Added seed data functionality for development environment
  • All metrics now reflect real database state and user activity
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```