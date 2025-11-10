This project was built as part of a React/Next.js frontend assignment.
I focused on implementing a clean cart flow and a minimal Tailwind UI. 
The coupon logic (every 5th order = 10% off) was fun to design — 
it’s all done in-memory for simplicity.



git clone https://github.com/your-username/nextjs-ecommerce-assignment.git
cd nextjs-ecommerce-assignment

# Install dependencies
npm install

# Start development server
npm run dev


Features

Add items to cart

Checkout with optional discount code

Every 5th order generates a 10% off coupon

Coupons are one-time use



/api/cart/add	(POST)	Add an item to cart
/api/cart/[userId]	(GET)	Get user’s current cart
/api/cart/apply	(POST)	Validate and preview coupon
/api/cart/checkout	(POST)	Checkout + consume coupon
/api/admin/stats	(GET)	View total orders & coupons