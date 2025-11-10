"use client";

import { useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
};

const PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Wireless Headphones",
    price: 1999,
    image: "https://picsum.photos/600?random=1",
  },
  {
    id: "p2",
    name: "Smartwatch",
    price: 2999,
    image: "https://picsum.photos/600?random=2",
  },
  {
    id: "p3",
    name: "Bluetooth Speaker",
    price: 1499,
    image: "https://picsum.photos/600?random=3",
  },
  {
    id: "p4",
    name: "Laptop Stand",
    price: 999,
    image: "https://picsum.photos/600?random=4",
  },
  {
    id: "p5",
    name: "USB-C Hub",
    price: 1299,
    image: "https://picsum.photos/600?random=5",
  },
];

type CartItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export default function Page() {
  const [userId] = useState("user_1");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    percent: number;
    discountApplied: number;
    totalAfterDiscount: number;
  } | null>(null);
  const [message, setMessage] = useState<string>("");
  const [activeCoupon, setActiveCoupon] = useState<{
    code: string;
    percent: number;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.add("dark");
    async function load() {
      try {
        const res = await fetch(`/api/cart/${encodeURIComponent(userId)}`);
        const json = await res.json();
        if (res.ok) setCart(json.cart.items || []);
      } catch (e) {
        console.error(e);
      }

      const saved = localStorage.getItem("appliedCoupon");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.code) {
          setCouponInput(parsed.code);
          awaitApplyPreview(parsed.code);
        }
      }
      await fetchActiveCoupon();
    }
    load();
  }, []);

  async function fetchActiveCoupon(): Promise<{
    code: string;
    percent: number;
  } | null> {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (!res.ok) {
        console.warn("Failed to load admin stats", data);
        setActiveCoupon(null);
        return null;
      }

      const active = (data.discountCodes || []).find(
        (d: any) => d.active && !d.used
      );
      if (active) {
        const coupon = { code: active.code, percent: active.percent };
        setActiveCoupon(coupon);
        return coupon;
      }
    } catch (e) {
      console.error("fetchActiveCoupon error", e);
    }

    setActiveCoupon(null);
    return null;
  }

  async function awaitApplyPreview(code: string) {
    try {
      const res = await fetch("/api/cart/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, discountCode: code }),
      });
      const json = await res.json();
      if (res.ok) {
        setAppliedCoupon({
          code: json.code,
          percent: json.percent,
          discountApplied: json.discountApplied,
          totalAfterDiscount: json.totalAfterDiscount,
        });
        localStorage.setItem(
          "appliedCoupon",
          JSON.stringify({ code: json.code })
        );
        setMessage(`Coupon ${json.code} applied.`);
      } else {
        setAppliedCoupon(null);
        localStorage.removeItem("appliedCoupon");
        setMessage(`Invalid coupon: ${json.error}`);
      }
    } catch (err: any) {
      setMessage(String(err?.message ?? err));
    }
  }

  const addToCart = async (product: Product) => {
    const res = await fetch("/api/cart/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, item: { ...product, qty: 1 } }),
    });
    const json = await res.json();
    if (res.ok) {
      setCart(json.cart.items);
      setMessage("Added to cart");
      if (appliedCoupon?.code) awaitApplyPreview(appliedCoupon.code);
    } else {
      setMessage(`Error adding item: ${json.error}`);
    }
  };

  const applyCoupon = async () => {
    if (!couponInput) {
      setMessage("Enter a coupon code");
      return;
    }
    awaitApplyPreview(couponInput);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    localStorage.removeItem("appliedCoupon");
    setMessage("Coupon removed");
  };

  const checkout = async () => {
    const res = await fetch("/api/cart/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, discountCode: appliedCoupon?.code }),
    });
    const json = await res.json();

    if (res.ok) {
      setCart([]);
      setAppliedCoupon(null);
      localStorage.removeItem("appliedCoupon");

      await fetchActiveCoupon();

      let msg = `Order placed • Total: ₹${json.order.total}`;
      if (json.generatedCoupon)
        msg += `\n New coupon: ${json.generatedCoupon.code}`;
      setMessage(msg);
    } else {
      setMessage(`Checkout failed: ${json.error}`);
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = appliedCoupon ? appliedCoupon.discountApplied : 0;
  const totalAfterDiscount = appliedCoupon
    ? appliedCoupon.totalAfterDiscount
    : total;

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100 transition-all duration-500">
      {activeCoupon && (
        <div className="fixed top-6 right-6 bg-emerald-900/40 border border-emerald-700 rounded-xl px-4 py-3 shadow-lg backdrop-blur-sm">
          <div className="text-sm text-emerald-300 font-semibold">
            Active Coupon
          </div>
          <div className="mt-1 flex items-center justify-between gap-4">
            <div className="text-emerald-100 font-bold tracking-wide">
              {activeCoupon.code}
            </div>
            <div className="text-xs text-emerald-400">
              -{activeCoupon.percent}%
            </div>
          </div>
        </div>
      )}
      <header className=" mx-auto p-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-linear-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Assignment Store
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Hope I get selected keeping my fingers crossed!
          </p>
        </div>
        <div className="text-sm text-slate-400 hidden sm:block">
          Guest • {userId}
        </div>
      </header>

      <main className=" mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-6 animate-[fadeIn_0.6s_ease-out]">
        <section className="md:col-span-2">
          <h2 className="text-lg font-semibold mb-4 text-slate-200">
            Products
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRODUCTS.map((p, i) => (
              <article
                key={p.id}
                style={{ animationDelay: `${i * 80}ms` }}
                className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden shadow-lg transform transition duration-300 hover:-translate-y-1 hover:shadow-xl slide-up"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-44 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-md font-semibold text-slate-100">
                    {p.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    High quality and reliable — great for everyday use.
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <div className="text-lg font-bold text-slate-50">
                        ₹{p.price}
                      </div>
                      <div className="text-xs text-slate-500">
                        Inclusive of taxes
                      </div>
                    </div>

                    <button
                      onClick={() => addToCart(p)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-white text-sm font-medium shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg sticky top-6 h-fit backdrop-blur-sm animate-[fadeIn_0.8s_ease-out]">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-100">
                Your Cart
              </h3>
              <p className="text-sm text-slate-400">{cart.length} item(s)</p>
            </div>
            <div className="text-sm text-slate-400">Preview</div>
          </div>

          <div className="divide-y divide-slate-800">
            {cart.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                Your cart is empty — add something you like!
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between animate-[fadeIn_0.5s_ease-out]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-sm font-medium text-slate-200">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-100">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        Qty: {item.qty}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-slate-100">
                    ₹{item.price * item.qty}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800">
            <div className="flex justify-between text-sm text-slate-400">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>

            {appliedCoupon && (
              <div className="mt-3 bg-emerald-900/30 border border-emerald-800 rounded-md p-3 animate-[fadeIn_0.4s_ease-out]">
                <div className="flex justify-between items-center text-sm">
                  <div>
                    <div className="font-medium text-emerald-200">
                      {appliedCoupon.code}
                    </div>
                    <div className="text-xs text-emerald-300">
                      -{appliedCoupon.percent}% applied
                    </div>
                  </div>
                  <div className="font-semibold text-emerald-100">
                    -₹{discount}
                  </div>
                </div>
                <div className="mt-2 flex justify-between items-center">
                  <div className="text-xs text-slate-400">
                    Total after discount
                  </div>
                  <div className="text-sm font-bold text-slate-50">
                    ₹{totalAfterDiscount}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Coupon code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="flex-1 border border-slate-700 rounded-lg px-3 py-2 text-sm bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-600"
              />
              <button
                onClick={applyCoupon}
                disabled={cart.length === 0}
                className="px-3 py-2 rounded-lg border border-cyan-600 text-cyan-400 text-sm font-semibold hover:bg-cyan-600/10 disabled:opacity-50"
              >
                Apply
              </button>
              <button
                onClick={removeCoupon}
                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-sm hover:bg-slate-700"
              >
                Remove
              </button>
            </div>

            <div className="mt-5">
              <button
                onClick={checkout}
                disabled={cart.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-linear-to-r from-emerald-500 to-teal-400 text-slate-900 font-semibold shadow-lg hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-transform"
              >
                Checkout • ₹{appliedCoupon ? totalAfterDiscount : total}
              </button>
            </div>
          </div>
        </aside>
      </main>

      <div
        className={`fixed right-6 bottom-6 w-80 max-w-full transform transition-all duration-500 ${
          message
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-6 pointer-events-none"
        }`}
      >
        <div className="bg-slate-900/90 border border-slate-700 text-slate-100 rounded-xl p-4 shadow-xl backdrop-blur-sm animate-[slideUp_0.4s_ease-out]">
          <div className="text-sm whitespace-pre-wrap">{message}</div>
        </div>
      </div>
    </div>
  );
}
