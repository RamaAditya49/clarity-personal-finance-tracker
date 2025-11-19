# Clarity: Personal Finance Tracker

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/RamaAditya49/clarity-personal-finance-tracker)

Clarity is a minimalist, visually-driven personal finance tracker designed for simplicity and elegance. The application enables users to effortlessly monitor their income and expenses through a clean, intuitive interface. The core of the application is a central dashboard that provides an at-a-glance overview of the user's financial health, including total balance, monthly income, and monthly expenses, visualized with subtle charts.

The entire experience is crafted with a 'less is more' philosophy, using generous white space, a refined color palette, and smooth micro-interactions to make financial tracking a calming and empowering experience.

## Key Features

-   **Minimalist Dashboard**: A single, clean view of your complete financial picture.
-   **At-a-Glance Summaries**: Instantly see your total balance, monthly income, and monthly expenses.
-   **Visual Cash Flow**: A simple, elegant chart to visualize income vs. expenses over time.
-   **Comprehensive Transaction List**: A detailed, sortable, and filterable history of all your financial activity.
-   **Seamless Data Entry**: Add new transactions without leaving the dashboard via a smooth slide-out panel.
-   **Full-Stack Type Safety**: Robust and maintainable codebase with shared types between the frontend and backend.

## Technology Stack

-   **Frontend**: React, Vite, React Router, Tailwind CSS
-   **UI Components**: shadcn/ui, Radix UI, Lucide Icons
-   **State Management**: Zustand (for complex client state)
-   **Charts**: Recharts
-   **Forms**: React Hook Form with Zod for validation
-   **Animations**: Framer Motion
-   **Backend**: Hono on Cloudflare Workers
-   **Storage**: Cloudflare Durable Objects
-   **Language**: TypeScript

## Getting Started

Follow these instructions to get the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or later)
-   [Bun](https://bun.sh/)
-   [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

### Installation

1.  **Clone the repository:**
    ```sh
    git clone <repository-url>
    cd clarity_finance_tracker
    ```

2.  **Install dependencies:**
    ```sh
    bun install
    ```

## Development

To run the application in development mode, which includes hot-reloading for both the frontend and the worker, use the following command:

```sh
bun dev
```

This will start the Vite development server for the React frontend and the Wrangler development server for the Hono backend. The application will be available at `http://localhost:3000`.

## Deployment

This project is configured for seamless deployment to Cloudflare's global network.

1.  **Build the project:**
    The deployment script automatically handles the build process.

2.  **Deploy to Cloudflare:**
    Run the following command to deploy the application:
    ```sh
    bun deploy
    ```
    This command will build the frontend assets, bundle the worker, and deploy everything to your Cloudflare account.

Alternatively, you can deploy directly from your GitHub repository using the button below.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/RamaAditya49/clarity-personal-finance-tracker)

## Project Structure

-   `src/`: Contains the frontend React application source code.
    -   `pages/`: Main application views/pages.
    -   `components/`: Reusable React components, including shadcn/ui components.
    -   `lib/`: Utility functions and API client.
-   `worker/`: Contains the backend Hono application running on Cloudflare Workers.
    -   `index.ts`: The entry point for the Cloudflare Worker.
    -   `user-routes.ts`: API route definitions.
    -   `entities.ts`: Durable Object entity definitions.
-   `shared/`: Contains TypeScript types and interfaces shared between the frontend and backend.

## License

This project is licensed under the MIT License.