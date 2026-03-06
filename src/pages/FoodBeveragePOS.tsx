import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Search, ShoppingCart, Plus, Minus, Trash2, Check, Loader2 } from "lucide-react";
import DenominationSelector from "./DenominationSelector";

interface CartItem {
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  stock: number;
}

export default function FoodBeveragePOS({ staff }: { staff: any }) {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amountPaid, setAmountPaid] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.getCategories().then(setCategories);
    loadProducts();
  }, []);

  const loadProducts = (categoryId?: string) => {
    const params: Record<string, string> = {};
    if (categoryId) params.category_id = categoryId;
    api.getProducts(params).then(setProducts);
  };

  const filteredProducts = products.filter(
    (p) => !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product_id: product.id, name: product.name, price: product.price, quantity: 1, stock: product.stock }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product_id === productId ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handlePayment = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const result = await api.sellProducts({
        items: cart.map((i) => ({ product_id: i.product_id, name: i.name, price: i.price, quantity: i.quantity })),
        payment_method: paymentMethod,
        amount_paid: amountPaid || total,
        sold_by: staff.id,
      });
      setSuccess(`Transaksi berhasil! ${result.transaction_code} | Kembalian: ${formatCurrency(result.change)}`);
      setCart([]);
      setShowPayment(false);
      setAmountPaid(0);
      loadProducts(selectedCategory);
      setTimeout(() => setSuccess(""), 5000);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg flex items-center gap-2">
          <Check className="w-5 h-5" />
          {success}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Products */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search & Categories */}
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Cari produk..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => { setSelectedCategory(""); loadProducts(); }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory ? "bg-primary text-white" : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              Semua
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => { setSelectedCategory(String(c.id)); loadProducts(String(c.id)); }}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === String(c.id) ? "bg-primary text-white" : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredProducts.map((p) => {
              const inCart = cart.find((i) => i.product_id === p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  disabled={p.stock <= 0}
                  className={`p-3 rounded-xl border text-left transition-all hover:shadow-sm ${
                    inCart ? "border-primary bg-primary/5" : "hover:border-gray-300"
                  } ${p.stock <= 0 ? "opacity-50" : ""}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <Badge variant="outline" className="text-[10px]">{p.category_name}</Badge>
                    {inCart && (
                      <Badge className="bg-primary text-white text-xs">{inCart.quantity}</Badge>
                    )}
                  </div>
                  <h3 className="font-medium text-sm mt-2">{p.name}</h3>
                  <p className="text-primary font-bold mt-1">{formatCurrency(p.price)}</p>
                  <p className="text-xs text-muted-foreground">
                    Stok: {p.stock} {p.unit}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Keranjang ({cart.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cart.length === 0 ? (
                <p className="text-center text-muted-foreground py-8 text-sm">Keranjang kosong</p>
              ) : (
                <>
                  {cart.map((item) => (
                    <div key={item.product_id} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateQuantity(item.product_id, -1)}
                          className="w-7 h-7 rounded-md border flex items-center justify-center hover:bg-gray-100"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product_id, 1)}
                          disabled={item.quantity >= item.stock}
                          className="w-7 h-7 rounded-md border flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.product_id)}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-sm font-medium w-20 text-right">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  ))}

                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Total</span>
                      <span className="text-xl font-bold text-primary">{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <Button className="w-full" size="lg" onClick={() => { setShowPayment(true); setAmountPaid(total); }}>
                    Bayar
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pembayaran</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Total ({cart.length} item)</p>
              <p className="text-2xl font-bold">{formatCurrency(total)}</p>
            </div>

            <div>
              <label className="text-sm font-medium">Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {["cash", "debit", "transfer"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setPaymentMethod(m)}
                    className={`p-2 text-sm rounded-lg border capitalize ${
                      paymentMethod === m ? "border-primary bg-primary/5 font-medium" : "hover:bg-gray-50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === "cash" && (
              <DenominationSelector total={total} onSelect={setAmountPaid} />
            )}

            {paymentMethod === "cash" && amountPaid > 0 && (
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Dibayar</span>
                  <span className="font-medium">{formatCurrency(amountPaid)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold mt-1">
                  <span>Kembalian</span>
                  <span className="text-green-700">{formatCurrency(Math.max(0, amountPaid - total))}</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPayment(false)}>Batal</Button>
            <Button onClick={handlePayment} disabled={loading || (paymentMethod === "cash" && amountPaid < total)}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Konfirmasi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
