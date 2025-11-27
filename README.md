This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Deploy with PM2

To deploy this application using PM2, follow these steps:

1.  **Build the project:**

    ```bash
    npm run build
    # or
    yarn build
    # or
    pnpm build
    ```

2.  **Install PM2 globally (if not already installed):**

    ```bash
    npm install -g pm2
    ```

3.  **Start the application:**

    ```bash
    pm2 start ecosystem.config.js
    ```

4.  **Useful PM2 commands:**

    -   List running processes: `pm2 list`
    -   View logs: `pm2 logs`
    -   Stop the application: `pm2 stop game-gemini-web`
    -   Restart the application: `pm2 restart game-gemini-web`
    -   Delete the application: `pm2 delete game-gemini-web`
