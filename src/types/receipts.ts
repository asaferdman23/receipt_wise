export type LineItem = {
    id: string;
    raw_name: string;
    qty: number;
    unit: string;
    price: number;
    discount_amount: number;
    category: string;
  };
  
  export type ParsedReceipt = {
    store: string;
    date: string;
    total: number;
    total_discount: number;
    items: LineItem[];
    raw_text?: string;
  };
  