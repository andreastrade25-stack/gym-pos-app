import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, DollarSign, TrendingUp, AlertTriangle, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard({ staff }: { staff: any }) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboardStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading...</div>;
  if (!stats) return <div className="text-center text-red-500">Failed to load dashboard</div>;

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const summaryCards = [
    { title: "Total Member", value: stats.total_members, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Kunjungan Hari Ini", value: stats.today_visits, icon: UserCheck, color: "text-green-600", bg: "bg-green-50" },
    { title: "Sedang Di Gym", value: stats.active_now, icon: Clock, color: "text-orange-600", bg: "bg-orange-50" },
    { title: "Pendapatan Hari Ini", value: formatCurrency(stats.today_revenue), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Pendapatan Bulan Ini", value: formatCurrency(stats.month_revenue), icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Total Staff", value: stats.total_staff, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Selamat datang, {staff.name}!</h2>
        <p className="text-muted-foreground text-sm">Ringkasan aktivitas gym hari ini</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {summaryCards.map((card) => (
          <Card key={card.title}>
            <CardContent className="p-4">
              <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{card.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Visits Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kunjungan 7 Hari Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.weekly_visits.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.weekly_visits}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(v: string) => v.slice(5)} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(221.2, 83.2%, 53.3%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data</p>
            )}
          </CardContent>
        </Card>

        {/* Revenue Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pendapatan Bulan Ini</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium">Membership</span>
              <span className="font-bold text-blue-700">{formatCurrency(stats.membership_revenue)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium">Produk (F&B)</span>
              <span className="font-bold text-green-700">{formatCurrency(stats.product_revenue)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border-t-2">
              <span className="text-sm font-bold">Total</span>
              <span className="font-bold">{formatCurrency(stats.month_revenue)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Expiring Memberships */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-500" />
              Membership Segera Berakhir (7 Hari)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.expiring_memberships.length > 0 ? (
              <div className="space-y-2">
                {stats.expiring_memberships.map((m: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-2 bg-yellow-50 rounded-lg text-sm">
                    <div>
                      <p className="font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.member_code} - {m.plan_name}</p>
                    </div>
                    <span className="text-yellow-700 font-medium">{m.end_date}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Tidak ada membership yang akan berakhir</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transaksi Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.recent_transactions.slice(0, 5).map((t: any) => (
                <div key={t.id} className="flex justify-between items-center p-2 rounded-lg hover:bg-gray-50 text-sm">
                  <div>
                    <p className="font-medium">{t.transaction_code}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.member_name || "Walk-in"} | {t.type === "membership" ? "Membership" : "Produk"}
                    </p>
                  </div>
                  <span className="font-semibold text-green-700">{formatCurrency(t.total_amount)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {stats.low_stock_products.length > 0 && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-base text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Stok Rendah
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {stats.low_stock_products.map((p: any) => (
                <div key={p.id} className="p-3 bg-red-50 rounded-lg">
                  <p className="font-medium text-sm">{p.name}</p>
                  <p className="text-red-600 font-bold">{p.stock} {p.unit}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
