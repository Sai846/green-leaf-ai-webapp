# GreenLeaf AI - Web App

Welcome to GreenLeaf AI! This is the web interface for our plant health assistant.

## Prerequisites

Before you can run this project, make sure you have the following installed on your system:

1.  **Node.js**: [Download and install Node.js](https://nodejs.org/) (Version 18 or higher is recommended).
2.  **npm**: This comes with Node.js.

## Getting Started

Follow these steps to get the project up and running:

1.  **Install Dependencies**: Open your terminal/command prompt in the `WebApp` folder and run:
    ```bash
    npm install
    ```
    This will install all the necessary packages.

2.  **Run in Development Mode**: Start the development server by running:
    ```bash
    npm run dev
    ```
    After running this, you'll see a local URL (e.g., `http://localhost:5173`). Open it in your browser!

## Deployment

To create a production-ready version of the app, run:
```bash
npm run build
```
The output will be in the `dist` folder.

## Note for Sharing
If you are sending this folder to a friend, **do not include the `node_modules` folder**. They will regenerate it when they run `npm install`.
