export type Item = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export type Cart = {
  userId: string;
  items: Item[];
};

export type Order = {
  id: string;
  userId: string;
  items: Item[];
  subtotal: number;
  discountApplied: number;
  total: number;
  discountCodeUsed?: string;
  createdAt: string;
};

export type DiscountCode = {
  code: string;
  percent: number;
  createdAt: string;
  active: boolean;
  used?: boolean;
};
