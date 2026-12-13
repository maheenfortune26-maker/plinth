# Plinth

A multi-vendor marketplace. Customers can buy from several independent stores in one checkout, each store runs its own dashboard, and an admin looks after the whole platform.

I built it as a case study in the awkward parts of running a marketplace: who gets which order, who gets paid and when, and keeping all of the money logic on the server.

- Live site: https://plinth-shop.vercel.app
- API: https://plinth-ten-rho.vercel.app

## What it does

Customers can search and filter products, save favourites, pay by card (Stripe) or cash on delivery, cancel an order before it ships, and ask for a refund once it has been delivered. They can also review what they bought and message a store.

Stores get a dashboard with sales figures, product management (with several images per product), time-limited events and discount codes. Orders show up in a queue with their status, refunds are handled there too, and stores can withdraw their earnings.

Admins can see platform-wide statistics, block customers or stores, look at every order, and approve or reject withdrawal requests.

A basket with items from three stores turns into three orders. Each store only sees and ships its own.

## Stack

| Layer | Tools |
| --- | --- |
| Client | React 18, Vite, Tailwind CSS, Redux Toolkit, React Router, Recharts |
| Server | Node, Express, Mongoose, Socket.io |
| Database | MongoDB Atlas |
| Payments | Stripe Payment Intents |
| Images | Cloudinary |
| Email | Nodemailer (optional) |

## Running it locally

You need Node 18 or newer, a MongoDB Atlas database, a Cloudinary account and a Stripe account (test mode is fine).

```bash
# API
cd server
cp .env.example .env      # then fill in the values
npm install
npm run seed:admin        # creates the admin account from ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev

# Client, in a second terminal
cd client
cp .env.example .env
npm install
npm run dev
```

The client runs on http://localhost:5173 and the API on http://localhost:5000.

### Environment variables

Server (`server/.env`):

| Name | Notes |
| --- | --- |
| `MONGO_URI` | Your Atlas connection string. Take the `<` and `>` off the password if you copied it from Atlas, and put the database name on the end (for example `.../plinth`). Without a name MongoDB quietly uses a database called `test`. |
| `JWT_SECRET`, `ACTIVATION_SECRET` | Long random strings. |
| `CLIENT_URL` | The address of the client, with no trailing slash. Separate several with commas. Requests from any other address are refused. |
| `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From the Cloudinary dashboard. |
| `STRIPE_SECRET_KEY` | `sk_test_...` |
| `SMTP_*` | Optional. If `SMTP_HOST` is empty, new accounts are verified straight away and no email is sent. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Only used by the admin seed script. Keep them in your local `.env`, not on the host. |
| `PLATFORM_FEE_PERCENT` | Defaults to 10. |

Client (`client/.env`): `VITE_API_URL` (the API address, without `/api`) and `VITE_STRIPE_PUBLIC_KEY` (`pk_test_...`).

To try a card payment, use `4242 4242 4242 4242` with any future expiry date and any CVC.

## Deploying

The client and the API are two separate projects. This is how the live site is set up, with both on Vercel.

**API**
1. Import the repository into Vercel, set the root directory to `server` and the preset to **Other**.
2. Add the server environment variables, with `NODE_ENV=production`.
3. `server/api/index.js` and `server/vercel.json` are already in the repo. They run the Express app as a single serverless function and reuse the database connection between requests.
4. In Atlas, open Network Access and allow the host. For a hobby project `0.0.0.0/0` works.
5. Run `npm run seed:admin` once from your own machine, pointed at the same database.

**Client**
1. Import the same repository again, root directory `client`, preset **Vite**.
2. Set `VITE_API_URL` to the API address and add the Stripe public key.
3. `client/vercel.json` rewrites every path to the app so deep links work.

Finally, set `CLIENT_URL` on the API to the exact client address and redeploy the API. Sign-in won't work until you do.

Things that caught me out:

- Use the main domain (for example `plinth-shop.vercel.app`) and not the long preview addresses Vercel generates for each deployment. The API only accepts the address in `CLIENT_URL`, so a preview link shows an empty store.
- Vercel can't hold a WebSocket open, so on this setup the chat inbox checks for new messages every five seconds instead of getting them instantly. For instant delivery, run the API on a host that stays on, such as Render or Railway (build `npm install`, start `npm start`). The code doesn't change.
- Vercel rejects requests bigger than about 4.5 MB, so keep product photos small.
- Login cookies are `httpOnly` and, in production, `SameSite=None; Secure`, so both sites must be on HTTPS. Some browsers block cookies between two different domains. Putting both on subdomains of the same custom domain avoids that.
- Render's free tier goes to sleep when idle, so the first request after a quiet spell can take around 30 seconds.

## How the money works

- The browser only sends product ids and quantities. The server looks up the prices, applies any coupon, adds delivery and works out the total. Nothing about price is taken from the client.
- For card payments, the server creates a Stripe Payment Intent for that total. When the order is placed it asks Stripe about the intent and checks that it succeeded, that the amount matches, that it belongs to the same customer and that it hasn't already been used.
- Each order records the platform fee. The store's share is added to its balance when the order is marked as delivered, not before.
- Approving a refund takes that share back off the store's balance (if it had already been added), puts the items back in stock and refunds the card.
- A withdrawal takes the money off the store's balance in a single atomic update, so the same money can't be requested twice. Rejecting a withdrawal puts it back.

## Project layout

```
server/src
  models/        Mongoose schemas
  controllers/   Request handlers, one file per area
  routes/        All routes in one file, grouped by role
  middleware/    Auth, roles, error handling
  utils/         Tokens, mail, Cloudinary upload helpers, seed scripts
  socket.js      Chat presence and delivery

client/src
  pages/         Storefront, account, seller/ and admin/
  components/    Shared UI and the error boundary
  features/      Redux slices (auth, cart, wishlist)
  api/           Axios instance
```

## Known limits

- Delivery is a flat $5 per store, free when a store's items come to $75 or more. There is no courier integration.
- Card payments are confirmed in the browser and then checked by the server. There is no Stripe webhook, so if a customer closes the tab after paying but before the order is created, the payment has to be matched up by hand. A webhook is the next thing to add for production.
- Chat is text only.
- Withdrawals are approved in the admin area, but the money itself is moved outside the app.
- The newsletter box in the footer only shows a confirmation message. It isn't connected to a mailing service.
- Prices are in USD only.
- There are no automated tests yet.

## Credits

The scope follows the multi-vendor system in Becodemy's MERN tutorial series. What I changed: restructured the code, used one role-based login instead of separate customer and store logins, moved price calculation to the server, replaced local image storage with Cloudinary, built the admin area and designed my own interface.
