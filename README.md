# Electroxtech theme

Electroxtech theme is an online shopping storefront built with Next.js. It includes product and category browsing, search, a shopping cart, customer accounts, checkout, and order pages. Product, account, and order data are supplied by a configurable backend API.

## Requirements

- Node.js (use an active LTS release)
- npm
- Access to the electoxtech backend API and its asset host

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root with the following values:

   ```dotenv
   API_ENDPOINT=https://your-api-host/api/
   ASSET_ENDPOINS=https://your-asset-host/
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=replace-with-a-long-random-secret
   ```

   `API_ENDPOINT` is concatenated directly with API paths, so include a trailing slash. `ASSET_ENDPOINS` is the asset base URL used to build product and site image URLs; keep the variable name exactly as shown. `NEXTAUTH_SECRET` should be a private, randomly generated value. Do not commit environment files or real credentials.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

Run `npm run build` before `npm run start`.

## Main routes

Next.js route groups are in parentheses and do not appear in the URL.

| URL | Description |
| --- | --- |
| `/` | Store home page |
| `/catalog` | Product catalog |
| `/catalog/[urlkey]` | Category catalog |
| `/product/[url_key]` | Product details |
| `/[urlkey]` | CMS content page |
| `/login` | Customer login |
| `/signup` | Customer registration |
| `/forget-password` | Password recovery |
| `/customer` | Customer account overview |
| `/customer/profile` | Customer profile |
| `/customer/addresses` | Saved addresses |
| `/customer/orders` | Customer orders |
| `/customer/orders/[order_id]` | Order details |
| `/customer/support` | Customer support and FAQs |
| `/checkout` | Checkout flow |
| `/success/[order_no]` | Order confirmation |

Customer routes are protected by `proxy.ts` and require an authenticated session. Login, registration, and password recovery are public.

## Project structure

```text
app/
  (auth)/       Login, registration, and password recovery routes
  (checkout)/   Checkout and order confirmation routes
  (customer)/   Protected account routes
  (public)/     Storefront, catalog, product, and CMS routes
  api/          NextAuth and logout handlers
  providers/    Session, Redux, query, network, and cart providers
components/
  checkout/     Checkout interface
  customer/     Account, address, order, and support UI
  elements/     Product, category, cart, and storefront elements
  layout/       Public header, navigation, search, and footer
  ui/           Shared UI primitives
lib/            API helpers, constants, types, and utilities
redux/          Redux store, cart slice, and RTK Query services
types/          Shared application and service types
public/         Static images, icons, and other public assets
```

## Application notes

- **API requests:** `lib/fetch-handler.ts` combines `API_ENDPOINT` with endpoint paths and supports `GET`, `POST`, `PUT`, and `DELETE` requests. Shared endpoint names are in `lib/constants.ts`.
- **Authentication:** NextAuth uses a credentials provider and the backend login endpoint. The session carries the backend access token for authenticated requests.
- **State:** Redux Toolkit stores cart state and RTK Query services. TanStack Query is also available for component-level server data.
- **Responsive storefront:** Public pages use the shared header and footer. The mobile header has a search toggle and bottom navigation; desktop navigation remains in the header.
- **Images:** Image URLs are built from `ASSET_ENDPOINS`. `next.config.ts` currently disables Next.js image optimization.

## Editing and adding routes

Add routes under the appropriate `app` route group. Shared page UI belongs in `components`; API paths and common configuration belong in `lib/constants.ts`. Keep authenticated customer pages within `app/(customer)` so they use the customer layout and route protection.

