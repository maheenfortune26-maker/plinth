
# Plinth

A multi-seller site where customers can purchase from multiple stores. Sellers manage their own store and access a back-end area. An administrator manages the system.

Example of implementing a multi-vendor system – determining who places an order, who is paid and when, and managing financial transactions on the server.



## What's in it

Customers can search for, favourite and purchase (credit card - via Stripe and/or cash on delivery) products. They can also amend (cancel) orders prior to dispatch and ask for a refund after goods have been delivered. Customers can also add comments about products they have received and communicate with stores.
Sellers have access to a back-end area to view sales information, manage product listings (including uploading multiple images), set up temporary promotions and generate discount codes. Orders are displayed here along with their status. Refunds can also be processed. Sellers can then withdraw funds from their account based on sales proceeds.

Admins can view statistics relating to the system. They can also block both customers and stores. All orders can be viewed and admin can authorise or decline fund withdrawal requests.

Multiple orders are generated for items purchased across different stores. Each store only sees and delivers orders for itself.

## Stack

| Layer | Tools |
| --- | --- |
Client React 18, Vite, Tailwind CSS, Redux Toolkit, React Router, Recharts
| Server | Node, Express, Mongoose, Socket.io |
| Database | MongoDB Atlas |
| Payments | Stripe Payment Intents |
| Media | Cloudinary |
| Email | Nodemailer (optional) |

## Running it locally

You will require NodeJS v18+, access to a MongoDB Atlas database, and a Cloudinary and Stripe (test) account.

```bash
# API
cd server
cp .env.example .env      # fill in the values
npm install
npm run seed:admin        # creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev

# Client, in a second terminal
cd client
cp .env.example .env
npm install
npm run dev
```

Client and API run on http://localhost:5173 and http://localhost:5000 respectively.

### Environment variables

For the server (server/.env):

| Name | Notes |
| --- | --- |
MONGO_URI Atlas connection details. Remove < and > around password if you pasted this from Atlas. Add a database name (eg .../plinth). JWT_SECRET and ACTIVATION_SECRET Long, randomly generated strings. CLIENT_URL Customer facing domain(s) – do not include a trailing slash. Separate with commas if using multiple. CLOUDINARY_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET Details available from Cloudinary.
| `STRIPE_SECRET_KEY` | `sk_test_...` |
STRIPE_SECRET_KEY sk_test_... [ `SMTP_*` OPTIONAL] If blank then customer account validation occurs instantly – no emails are sent. ADMIN_EMAIL and ADMIN_PASSWORD Only used once (by a seeding script).
| `PLATFORM_FEE_PERCENT` | Defaults to 10. |

For the client (client/.env):
Stripe test credit card: 4242 4242 4242 4242. Expiry date can be any future date. CVC can be any number.
## Deploying
Client and API are deployed independently.

API on Render (or Railway)
Create a new web service using this project – specify server as the root folder. Use npm install to install dependencies and then npm start to start the service. Add environment variables as above. Ensure NODE_ENV is set to production. Also specify CLIENT_URL as the address of your Vercel deployment. In Atlas, open Network Access and permit access from the IP address of the machine being used to deploy. For a ‘hobby’ deployment 0.0.0.0/0 will suffice. Run npm run seed:admin (once) using the Render terminal (or run locally specifying the same database).

Client on Vercel
Import this project (specify client as the root folder). Choose Vite as the framework. Enter the Render URL (without the /api part) as VITE_API_URL. Also enter the Stripe public key. The vercel.json file already sets up re-direction so that deep links function correctly.

Both client and API use httpOnly cookies. Additionally, in production, cookies also use attributes SameSite=None; Secure – which allows customers to login to both sites (which must both use HTTPS). This is key to enabling cross domain login.

(Note: Render’s free service puts services to sleep when they are not active. So, following periods of inactivity the first request to a service may take around 30 seconds to process.)

## How the money works
Product IDs and quantities are sent from the browser to the server. Prices are looked up and then adjusted for any discounts. Delivery charges are added and a total cost calculated. Never trust any client-side data relating to pricing. For credit card payments, the server generates a Stripe Payment Intent for the total cost. Once an order is submitted the server then connects to Stripe to confirm that the Payment Intent was successfully processed. It also confirms that the amount corresponds to that for the order and that it relates to the correct customer. Further, it ensures that the Payment Intent has not already been used. A platform charge is added to each order. A seller’s portion of order proceeds is added to their account when an order is labelled as delivered (not earlier). When approving a refund (if funds were previously added to a customer’s account) items are re-stocked and cards refunded. Withdrawals cause an immediate (single) update to a customer’s account balance. So funds cannot be double spent. Declining a withdrawal reinstates funds.

## Project layout
```

server/src
models/        Mongoose schemas
controllers/   Request handlers, one file per area
routes/        All routes in one file, grouped by role
middleware/    Auth, roles, error handling
utils/         Tokens, mail, Cloudinary upload helpers
socket.js      Chat presence and delivery

client/src
pages/         Storefront, account, seller/ and admin/
components/    Shared UI
features/      Redux slices (auth, cart, wishlist)
api/           Axios instance
```

## Known limits

Flat rate ($5) per store for delivery charges. No integration with delivery services. Credit card payments are authorised in the browser. The server then verifies these payments. Note – there is no Stripe webhook so if a customer closes their browser before an order is created following a card payment, manual action is required to reconcile payments. Implementation of a webhook should be considered for production deployment. Only text-based chat is supported. Fund withdrawals are managed (and authorised) via the admin area. Actual fund transfers occur externally (outside of this application). Only USD currency is supported. Automated testing is not currently implemented.

## Credits

This project follows the multi-vendor system described in Becodemy’s MERN tutorial series. Improvements include restructured code, implementation of a unified (role-based) authentication system (rather than separate logins for customers and stores), moving price calculations to the server, replacing local image storage with Cloudinary, adding an admin interface and developing a bespoke UI.