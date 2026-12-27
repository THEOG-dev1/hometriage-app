# Start Here — your version control setup

Goal: keep all your code in GitHub so every change is saved and you can "just keep building."

## First time (one-time setup, ~10 minutes)

The easiest tool for this, no command line, is **GitHub Desktop**.

1. Make a free GitHub account at https://github.com (if you don't have one).
2. Download **GitHub Desktop**: https://desktop.github.com
3. Open it, sign in with your GitHub account.
4. Click **File → New Repository**. Name it `cantkillspencer-hometriage`. Pick a local
   folder. Choose **Private** (you can make it public later).
5. Copy the files from this project folder (`index.html`, `README.md`, `START-HERE.md`,
   and the `docs` folder) into that new repository folder.
6. Back in GitHub Desktop you'll see the files listed as changes. Type a short message
   like "first commit" and click **Commit to main**, then **Publish repository**.

Done. Your code now lives on GitHub.

## Every time you change something (the loop)

1. Edit `index.html` (or have me edit it).
2. Open GitHub Desktop. It shows exactly what changed.
3. Type a one-line message describing the change. Click **Commit to main**.
4. Click **Push origin**.

That's the whole loop. Commit early, commit often. Every commit is a save point you
can return to.

## To actually run the app with AI

GitHub stores the code; it doesn't run the AI version. To run it, copy `index.html`
into a Claude chat and ask for an HTML artifact (see README). That's where your
subscription powers the "AI reading on" mode.
