import { Cart, Order, DiscountCode, Item } from "@/types";

const NTH_ORDER = 5;
const DISCOUNT_PERCENT = 10;

class InMemoryStore {
  carts: Map<string, Cart> = new Map();
  orders: Order[] = [];
  discountCodes: DiscountCode[] = [];

  addItemToCart(userId: string, item: Item) {
    const existing = this.carts.get(userId) ?? { userId, items: [] };
    const idx = existing.items.findIndex((it) => it.id === item.id);
    if (idx === -1) existing.items.push({ ...item });
    else existing.items[idx].qty += item.qty;

    this.carts.set(userId, existing);
    return existing;
  }

  getCart(userId: string) {
    return this.carts.get(userId) ?? { userId, items: [] };
  }

  checkout(userId: string, discountCode?: string) {
    const cart = this.getCart(userId);
    if (!cart.items.length) throw new Error("Cart is empty");

    const subtotal = cart.items.reduce((s, it) => s + it.price * it.qty, 0);
    let discountApplied = 0;
    let usedCode: string | undefined;

    if (discountCode) {
      const codeObj = this.discountCodes.find((c) => c.code === discountCode);
      if (!codeObj) throw new Error("Invalid discount code");
      if (!codeObj.active || codeObj.used) throw new Error("Discount code not available");

      discountApplied = Math.round((subtotal * codeObj.percent) / 100);
      codeObj.used = true;
      codeObj.active = false;
      usedCode = codeObj.code;
    }

    const total = subtotal - discountApplied;
    const order: Order = {
      id: `order_${this.orders.length + 1}_${Date.now()}`,
      userId,
      items: cart.items.map((i) => ({ ...i })),
      subtotal,
      discountApplied,
      total,
      discountCodeUsed: usedCode,
      createdAt: new Date().toISOString(),
    };

    this.orders.push(order);
    this.carts.set(userId, { userId, items: [] });

    let generatedCoupon: DiscountCode | undefined;
    if (this.orders.length % NTH_ORDER === 0) {
      generatedCoupon = this.createDiscountCode();
    }

    return { order, generatedCoupon };
  }

  createDiscountCode() {
    const hasActive = this.discountCodes.some((c) => c.active && !c.used);
    if (hasActive) throw new Error("Active discount code already present");

    const code = `COUPON-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const dc: DiscountCode = {
      code,
      percent: DISCOUNT_PERCENT,
      createdAt: new Date().toISOString(),
      active: true,
      used: false,
    };
    this.discountCodes.push(dc);
    return dc;
  }

  eligibleToGenerate() {
    const count = this.orders.length;
    return count > 0 && count % NTH_ORDER === 0 && !this.discountCodes.some((c) => c.active && !c.used);
  }

  listStats() {
    const totalItemsPurchased = this.orders.reduce(
      (s, o) => s + o.items.reduce((si, it) => si + it.qty, 0),
      0
    );
    const totalPurchaseAmount = this.orders.reduce((s, o) => s + o.subtotal, 0);
    const totalDiscountAmount = this.orders.reduce((s, o) => s + o.discountApplied, 0);
    return {
      totalOrders: this.orders.length,
      totalItemsPurchased,
      totalPurchaseAmount,
      totalDiscountAmount,
      discountCodes: this.discountCodes,
      orders: this.orders,
    };
  }

  resetAll() {
    this.carts.clear();
    this.orders = [];
    this.discountCodes = [];
  }
}

export const store = new InMemoryStore();
