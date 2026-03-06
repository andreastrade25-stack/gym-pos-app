import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Pencil, Loader2, Package } from "lucide-react";

export default function CategoryManagement() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [showCatForm, setShowCatForm] = useState(false);
  const [showProdForm, setShowProdForm] = useState(false);
  const [editingCat, setEditingCat] = useState<any>(null);
  const [editingProd, setEditingProd] = useState<any>(null);
  const [catForm, setCatForm] = useState({ name: "", description: "", type: "food" });
  const [prodForm, setProdForm] = useState({ name: "", category_id: "", price: "", cost: "", stock: "", unit: "pcs" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    api.getCategories().then(setCategories);
    api.getProducts().then(setProducts);
  };

  const handleCatSubmit = async () => {
    if (!catForm.name) return;
    setLoading(true);
    try {
      if (editingCat) {
        await api.updateCategory(editingCat.id, catForm);
      } else {
        await api.createCategory(catForm);
      }
      setShowCatForm(false);
      setEditingCat(null);
      setCatForm({ name: "", description: "", type: "food" });
      loadData();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProdSubmit = async () => {
    if (!prodForm.name || !prodForm.price) return;
    setLoading(true);
    try {
      const data = {
        ...prodForm,
        category_id: prodForm.category_id ? Number(prodForm.category_id) : null,
        price: Number(prodForm.price),
        cost: Number(prodForm.cost) || 0,
        stock: Number(prodForm.stock) || 0,
      };
      if (editingProd) {
        await api.updateProduct(editingProd.id, data);
      } else {
        await api.createProduct(data);
      }
      setShowProdForm(false);
      setEditingProd(null);
      setProdForm({ name: "", category_id: "", price: "", cost: "", stock: "", unit: "pcs" });
      loadData();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="categories">
        <TabsList>
          <TabsTrigger value="categories">Kategori</TabsTrigger>
          <TabsTrigger value="products">Produk</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">Kategori Produk</h3>
            <Button size="sm" onClick={() => { setEditingCat(null); setCatForm({ name: "", description: "", type: "food" }); setShowCatForm(true); }}>
              <Plus className="w-4 h-4 mr-1" />
              Tambah
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.description}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">{c.type}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {products.filter((p) => p.category_id === c.id).length} produk
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() => {
                      setEditingCat(c);
                      setCatForm({ name: c.name, description: c.description || "", type: c.type });
                      setShowCatForm(true);
                    }}
                  >
                    <Pencil className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">Daftar Produk</h3>
            <Button size="sm" onClick={() => { setEditingProd(null); setProdForm({ name: "", category_id: "", price: "", cost: "", stock: "", unit: "pcs" }); setShowProdForm(true); }}>
              <Plus className="w-4 h-4 mr-1" />
              Tambah Produk
            </Button>
          </div>

          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left p-3 font-medium">Produk</th>
                  <th className="text-left p-3 font-medium">Kategori</th>
                  <th className="text-right p-3 font-medium">Harga</th>
                  <th className="text-right p-3 font-medium">Modal</th>
                  <th className="text-right p-3 font-medium">Stok</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-muted-foreground">{p.category_name}</td>
                    <td className="p-3 text-right font-medium">{formatCurrency(p.price)}</td>
                    <td className="p-3 text-right text-muted-foreground">{formatCurrency(p.cost)}</td>
                    <td className="p-3 text-right">
                      <span className={p.stock <= p.min_stock ? "text-red-600 font-bold" : ""}>
                        {p.stock} {p.unit}
                      </span>
                    </td>
                    <td className="p-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingProd(p);
                          setProdForm({
                            name: p.name,
                            category_id: String(p.category_id || ""),
                            price: String(p.price),
                            cost: String(p.cost),
                            stock: String(p.stock),
                            unit: p.unit,
                          });
                          setShowProdForm(true);
                        }}
                      >
                        <Pencil className="w-3 h-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Category Form */}
      <Dialog open={showCatForm} onOpenChange={setShowCatForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? "Edit Kategori" : "Tambah Kategori"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Nama *</label>
              <Input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Deskripsi</label>
              <Input value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Tipe</label>
              <div className="grid grid-cols-4 gap-2 mt-1">
                {["food", "beverage", "supplement", "merchandise"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setCatForm({ ...catForm, type: t })}
                    className={`p-2 text-xs rounded-lg border capitalize ${
                      catForm.type === t ? "border-primary bg-primary/5 font-medium" : "hover:bg-gray-50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCatForm(false)}>Batal</Button>
            <Button onClick={handleCatSubmit} disabled={loading || !catForm.name}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product Form */}
      <Dialog open={showProdForm} onOpenChange={setShowProdForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProd ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Nama *</label>
              <Input value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Kategori</label>
              <select
                className="w-full border rounded-lg p-2 text-sm"
                value={prodForm.category_id}
                onChange={(e) => setProdForm({ ...prodForm, category_id: e.target.value })}
              >
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Harga Jual *</label>
                <Input type="number" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Harga Modal</label>
                <Input type="number" value={prodForm.cost} onChange={(e) => setProdForm({ ...prodForm, cost: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Stok</label>
                <Input type="number" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium">Satuan</label>
                <Input value={prodForm.unit} onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProdForm(false)}>Batal</Button>
            <Button onClick={handleProdSubmit} disabled={loading || !prodForm.name || !prodForm.price}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
