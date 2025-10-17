# Personal AI Task Manager

This is a web-based interface for a personal AI assistant, built with Next.js and Tailwind CSS. The application features a primary chat window for interacting with an AI backend (powered by n8n) and a sidebar for displaying a list of upcoming events.

---

## Features

-   **Responsive Two-Column Layout**: A main chat area and a sidebar for events, which collapses on small screens.
-   **AI Chat Interface**: Send messages to an n8n webhook and receive streaming responses.
-   **Markdown Rendering**: AI responses are correctly rendered as Markdown, supporting lists, code, bolding, and more.
-   **Custom Loading Animation**: A "bouncing wave" animation displays while the AI is processing a response.
-   **Events Panel**: A sidebar component displays a list of (currently static) upcoming events.

---

## Tech Stack

-   **Framework**: [Next.js](https://nextjs.org/) (with App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Markdown Rendering**: [react-markdown](https://github.com/remarkjs/react-markdown)
-   **Typography Styling**: [@tailwindcss/typography](https://tailwindcss.com/docs/typography-plugin)
-   **Backend**: [n8n](https://n8n.io/) (self-hosted or cloud)

---

## Getting Started

Follow these instructions to get the project running locally on your machine.

### Prerequisites

-   [Node.js](https://nodejs.org/en) (v18 or later)
-   [npm](https://www.npmjs.com/) (or pnpm/yarn)
-   A running **n8n instance** with a webhook workflow.

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/masud70/AI-Task-Manager.git
    cd ai_task_manager
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Run the development server:**

    ```bash
    npm run dev
    ```

4.  **n8n Setup**

    import `n8n.json` file into your n8n server and activate the workflow.

    Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

![alt text](image-1.png)
![alt text](image.png)
