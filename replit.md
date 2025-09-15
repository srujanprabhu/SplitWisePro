# Overview

SplitEase is a modern bill-splitting web application similar to Splitwise that allows users to create groups, split expenses, and track balances among friends. The application provides a clean, intuitive interface for managing shared expenses with features like group creation, expense tracking, and real-time balance calculations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with **React + TypeScript** using Vite as the build tool. The application follows a modern component-based architecture with:

- **Routing**: Uses Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible design
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

The application implements a protected route pattern where unauthenticated users are redirected to a landing page, while authenticated users access the main dashboard and group management features.

## Backend Architecture
The backend uses **Node.js with Express.js** in a REST API architecture:

- **Database Layer**: Drizzle ORM with PostgreSQL (Neon serverless) for type-safe database operations
- **Authentication**: Replit's built-in OIDC authentication with session management
- **API Structure**: RESTful endpoints for groups, expenses, and user management
- **Session Storage**: PostgreSQL-based session store with connect-pg-simple

The storage layer is abstracted through an interface pattern, making it easy to swap database implementations if needed.

## Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon serverless for scalability
- **ORM**: Drizzle for type-safe database queries and migrations
- **Session Storage**: Database-backed sessions for authentication persistence
- **Schema Design**: Relational design with proper foreign key constraints and cascade deletes

Key database tables include:
- `users`: User profiles and authentication data
- `groups`: Expense groups with metadata
- `group_members`: Many-to-many relationship between users and groups
- `expenses`: Individual expense records
- `expense_splits`: Detailed split information for each expense

## Authentication and Authorization
- **Provider**: Replit OIDC authentication for seamless integration
- **Session Management**: Express-session with PostgreSQL storage
- **Middleware**: Custom authentication middleware for protected routes
- **User Flow**: Automatic redirect to Replit login for unauthenticated users

The system maintains user sessions securely and provides automatic token refresh functionality.

## External Dependencies

- **Database**: Neon PostgreSQL serverless database for data persistence
- **Authentication**: Replit OIDC service for user authentication
- **UI Library**: Radix UI primitives for accessible, unstyled components
- **Icons**: Lucide React for consistent iconography
- **Styling**: Tailwind CSS for utility-first styling
- **Validation**: Zod for runtime type checking and form validation
- **Development**: Vite for fast development and building, with Replit-specific plugins for enhanced development experience

The application is designed to run seamlessly on Replit's platform with automatic database provisioning and authentication integration.