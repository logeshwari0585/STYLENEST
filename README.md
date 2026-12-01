# STYLE NEST — Premium Fashion E-Commerce Store

A modern, responsive, Baby Pink (`#F8C8DC`) & White (`#FFFFFF`) fashion e-commerce storefront built with semantic HTML5, CSS3 Flexbox/Grid, and modular Vanilla JavaScript.

## Project Structure

```
STYLE NEST/
├── index.html          # Main storefront, Product Details view & Checkout view
├── css/
│   └── styles.css      # Baby Pink, White & Soft Rose Pink design system + responsive styles
├── js/
│   ├── data.js         # Categories, product catalog, blog posts, benefits & FAQ data
│   └── app.js          # Cart persistence, discount math, filtering, sorting, PDP & checkout
├── assets/
│   └── images/         # Local studio product photography
└── README.md
```

## How to Run

### Option 1: Open Directly in Any Browser (Zero Setup)
1. Navigate to `c:\loki's\STYLE NEST\`.
2. Double-click `index.html` (or right-click -> **Open with** -> Chrome / Edge / Firefox).

### Option 2: Run with VS Code Live Server (Recommended for Development)
1. Open the `STYLE NEST` folder in Visual Studio Code.
2. Install/use the **Live Server** extension.
3. Right-click `index.html` and select **Open with Live Server**.

## Key Features Implemented
- **Header & Navigation**: Logo, smooth section navigation, expandable live Search Bar, Account/Wishlist/Orders modal, Shopping Bag drawer trigger with live item count badge, and mobile drawer.
- **Hero & Mega Sale**: Editorial men's & women's model showcase, "Elevate Your Style" hero, "New Collection Available Now" highlight, and live countdown Mega Fashion Sale banner (`NEST10` promo code).
- **Shop by Category**: 10 clickable categories (`T-Shirts`, `Women's Tops`, `Shirts`, `Trousers`, `Jeans`, `Dresses`, `Watches`, `Smart Watches`, `Caps`, `Shoes`).
- **Filtering, Search & Sorting**: Live text search, category filter pills, and sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Highest Discount`, `Top Rated`).
- **Shopping Cart & Local Storage**: Add to Cart, `+`/`-` quantity controls, item removal, live subtotal & discount savings calculation, Free Shipping tracker (free above ₹999), and full persistence across refreshes via `localStorage`.
- **Product Details & Checkout**: Dedicated Product Details view (`#product/<id>`) with size/color selection and Checkout view (`#checkout`) with shipping validation, payment selector, promo code `NEST10`, and Order Confirmation saved to order history.
