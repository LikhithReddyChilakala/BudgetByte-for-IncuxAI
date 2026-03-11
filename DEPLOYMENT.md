# Project: BudgetByte
**Deployment Guide for Vercel**

BudgetByte has been specifically architected for a zero-configuration, 1-click deployment on Vercel using the Next.js App Router.

### Prerequisites
1. A GitHub (or GitLab/Bitbucket) account.
2. A free [Vercel](https://vercel.com) account.

---

### Step-by-Step Deployment Instructions

#### 1. Push Code to GitHub
First, you need to push your local repository to GitHub. Open your terminal in the `budgetbyte` folder and run the following commands:
```bash
git add .
git commit -m "Initial commit: BudgetByte production ready"
git branch -M main
git remote add origin https://github.com/[YOUR-USERNAME]/[YOUR-REPO-NAME].git
git push -u origin main
```

#### 2. Deploy on Vercel
1. Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click the **"Add New..."** button and select **"Project"**.
3. Under the "Import Git Repository" section, locate the repo you just pushed and click **"Import"**.
4. Vercel will automatically detect that this is a **Next.js** project.
5. You **do not** need to change any Build or Output settings. Vercel's default Next.js preset is perfect (`npm run build`).
6. Click the big **"Deploy"** button.

#### 3. Verification
Vercel will build the project (which takes about 30-45 seconds). Once complete, you will be given a live `.vercel.app` URL. 

Because we engineered the Frankfurter API calls to utilize Next.js server routing (`/api/rates`), everything will securely proxy through Vercel's Edge/Serverless functions automatically without any domain or CORS configuration required!

You're done. Your sleek, high-performance financial cockpit is live.
