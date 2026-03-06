import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Search, UserPlus, CreditCard, Check, Loader2 } from "lucide-react";
import DenominationSelector from "./DenominationSelector";

export default function MembershipPOS({ staff }: { staff: any }) {
  const [members, setMembers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amountPaid, setAmountPaid] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [showNewMember, setShowNewMember] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", phone: "", email: "", gender: "male" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.getPlans().then(setPlans);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.length >= 2) {
        api.getMembers({ search }).then(setMembers);
      } else {
        setMembers([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const handleSelectMember = async (member: any) => {
    const detail = await api.getMember(member.id);
    setSelectedMember(detail);
  };

  const handlePurchase = async () => {
    if (!selectedMember || !selectedPlan) return;
    setLoading(true);
    try {
      const result = await api.purchaseMembership({
        member_id: selectedMember.id,
        plan_id: selectedPlan.id,
        payment_method: paymentMethod,
        amount_paid: amountPaid || selectedPlan.price,
        sold_by: staff.id,
      });
      setSuccess(`Berhasil! Kode: ${result.transaction_code}`);
      setShowPayment(false);
      setSelectedMember(null);
      setSelectedPlan(null);
      setAmountPaid(0);
      setTimeout(() => setSuccess(""), 5000);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMember = async () => {
    if (!newMember.name) return;
    setLoading(true);
    try {
      const created = await api.createMember(newMember);
      setSelectedMember(created);
      setShowNewMember(false);
      setNewMember({ name: "", phone: "", email: "", gender: "male" });
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-lg flex items-center gap-2">
          <Check className="w-5 h-5" />
          {success}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Member Selection */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pilih Member</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari nama / kode member..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Button variant="outline" className="w-full" onClick={() => setShowNewMember(true)}>
                <UserPlus className="w-4 h-4 mr-2" />
                Member Baru
              </Button>

              <div className="space-y-2 max-h-64 overflow-auto">
                {members.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleSelectMember(m)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedMember?.id === m.id ? "border-primary bg-primary/5" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm">{m.name}</p>
                        <p className="text-xs text-muted-foreground">{m.member_code}</p>
                      </div>
                      <Badge variant={m.status === "active" ? "default" : "secondary"}>{m.status}</Badge>
                    </div>
                  </button>
                ))}
              </div>

              {/* Selected member info */}
              {selectedMember && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-semibold">{selectedMember.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedMember.member_code} | {selectedMember.phone}</p>
                  {selectedMember.active_membership ? (
                    <div className="mt-2 p-2 bg-white rounded text-xs">
                      <p className="font-medium text-green-700">Membership Aktif</p>
                      <p>{selectedMember.active_membership.plan_name}</p>
                      <p>Berakhir: {selectedMember.active_membership.end_date}</p>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-red-600 font-medium">Tidak ada membership aktif</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Plan Selection */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pilih Paket Membership</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => {
                      setSelectedPlan(plan);
                      setAmountPaid(plan.price);
                    }}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedPlan?.id === plan.id
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Badge variant="outline" className="mb-2">{plan.category}</Badge>
                    <h3 className="font-bold text-lg">{plan.name}</h3>
                    <p className="text-xs text-muted-foreground mb-2">{plan.description}</p>
                    <p className="text-xl font-bold text-primary">{formatCurrency(plan.price)}</p>
                    <p className="text-xs text-muted-foreground">{plan.duration_days} hari</p>
                  </button>
                ))}
              </div>

              {selectedMember && selectedPlan && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-medium">{selectedMember.name} - {selectedPlan.name}</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(selectedPlan.price)}</p>
                  </div>
                  <Button size="lg" onClick={() => setShowPayment(true)}>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Bayar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pembayaran Membership</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-muted-foreground">Member</p>
              <p className="font-medium">{selectedMember?.name}</p>
              <p className="text-sm text-muted-foreground mt-2">Paket</p>
              <p className="font-medium">{selectedPlan?.name}</p>
              <p className="text-sm text-muted-foreground mt-2">Total</p>
              <p className="text-2xl font-bold">{selectedPlan && formatCurrency(selectedPlan.price)}</p>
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

            {paymentMethod === "cash" && selectedPlan && (
              <DenominationSelector total={selectedPlan.price} onSelect={setAmountPaid} />
            )}

            {paymentMethod === "cash" && amountPaid > 0 && selectedPlan && (
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Dibayar</span>
                  <span className="font-medium">{formatCurrency(amountPaid)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold mt-1">
                  <span>Kembalian</span>
                  <span className="text-green-700">
                    {formatCurrency(Math.max(0, amountPaid - selectedPlan.price))}
                  </span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPayment(false)}>Batal</Button>
            <Button onClick={handlePurchase} disabled={loading || (paymentMethod === "cash" && amountPaid < (selectedPlan?.price || 0))}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Konfirmasi Pembayaran
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Member Dialog */}
      <Dialog open={showNewMember} onOpenChange={setShowNewMember}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Member Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Nama *</label>
              <Input value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">No. HP</label>
              <Input value={newMember.phone} onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <Input value={newMember.email} onChange={(e) => setNewMember({ ...newMember, email: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Gender</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {["male", "female"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setNewMember({ ...newMember, gender: g })}
                    className={`p-2 text-sm rounded-lg border capitalize ${
                      newMember.gender === g ? "border-primary bg-primary/5" : "hover:bg-gray-50"
                    }`}
                  >
                    {g === "male" ? "Laki-laki" : "Perempuan"}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewMember(false)}>Batal</Button>
            <Button onClick={handleCreateMember} disabled={loading || !newMember.name}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
