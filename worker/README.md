# X profile lookup (Cloudflare Worker)

The game can't hold your X API key: GitHub Pages serves every file publicly. This small Worker holds the key instead. The game asks it for a handle and gets back followers, following, posts, join year and bio.

- **Cost:** X charges about $0.01 per profile lookup, so a fight between two new handles costs about 2¢. The Worker remembers each profile for 24 hours, so a rematch, or anyone else fighting the same account that day, is free. A handle that doesn't exist is remembered for an hour, so typos don't cost twice.
- **Locked to your site:** only the addresses in `ALLOWED_ORIGINS` can use it, so nobody else can spend your credits from their own website.
- **Cloudflare:** the free Workers plan covers it.

Everything below works from a phone browser.

## 1. Get an X API key

1. Go to **console.x.com** and sign in with your X account.
2. Create a project and an app (any name, for example "Cleeroy's Fight Club").
3. Open the app's **Keys and tokens** and copy the **Bearer Token**. Keep it somewhere safe; you'll paste it into Cloudflare in step 3.
4. Buy a small amount of credits and set a **spending limit**, so a busy day can never surprise you.

## 2. Create the Worker

1. Go to **dash.cloudflare.com** and make a free account if you don't have one.
2. Open **Workers & Pages → Create → Create Worker**. Name it `cleeroys-lookup` and select **Deploy**.
3. Select **Edit code**, delete everything in the editor, paste in the whole of `lookup.js` from this folder, and select **Deploy**.

## 3. Add the settings

In the Worker, open **Settings**.

1. **Variables and Secrets → Add:**
   - Type **Secret**, name `X_BEARER_TOKEN`, value: the Bearer Token from step 1.
   - Type **Text**, name `ALLOWED_ORIGINS`, value: `https://cleeroysfightclub.victorianuestra.com,https://yourfavwhitemex.github.io`
2. **Storage & Databases → KV → Create** a namespace called `cleeroys-profiles`.
3. Back in the Worker: **Settings → Bindings → Add → KV namespace**. Variable name `PROFILES`, namespace `cleeroys-profiles`. Save and deploy.

## 4. Connect the game

Copy the Worker's address, which looks like `https://cleeroys-lookup.<your-name>.workers.dev`, and put it in `PROXY_URL` near the top of the script in `index.html` (or send it to Claude to do). Push, and the game looks up every handle live. The paste boxes hide themselves, since they're only a fallback now.

## Check it

Open `https://cleeroys-lookup.<your-name>.workers.dev/?u=yourfavwhitemex` in a browser. It answers *"This site is not allowed to use the lookup"*: that's the site lock working. The real test is a fight on the game's own site, where both cards should show **LIVE FROM X**.

| The game shows | What it means |
| --- | --- |
| LIVE FROM X on both cards | Working |
| GUESSED stamps | The lookup didn't answer: wrong `PROXY_URL`, the Worker isn't deployed, or X was busy |
| "Couldn't find @… on X" | No such account (or it's suspended) |

If lookups stop, open the Worker's **Logs**. "The X key is missing, wrong, or out of credits" means step 1 or 3 needs another look, or the credits ran out.
