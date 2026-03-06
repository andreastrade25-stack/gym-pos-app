import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Loader2, UserX } from "lucide-react";

export default function StaffManagement({ staff: currentStaff }: { staff: any }) {
  const [staffList, setStaffList] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", email: "", pin: "", role: "staff", phone: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = () => api.getStaff().then(setStaffList);

  const handleSubmit = async () => {
    if (!form.name || !form.email || (!editing && !form.pin)) return;
    setLoading(true);
    try {
      if (editing) {
        await api.updateStaff(editing.id, form);
      } else {
        await api.createStaff(form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ name: "", email: "", pin: "", role: "staff", phone: "" });
      loadStaff();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (s: any) => {
    setEditing(s);
    setForm({ name: s.name, email: s.email, pin: "", role: s.role, phone: s.phone || "" });
    setShowForm(true);
  };

  const handleDeactivate = async (id: number) => {
    if (!confirm("Yakin ingin menonaktifkan staff ini?")) return;
    await api.deleteStaff(id);
    loadStaff();
  };

  const isAdmin = currentStaff.role === "admin" || currentStaff.role === "manager";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Staff Management</h2>
          <p className="text-sm text-muted-foreground">Kelola staff dan akses</p>
        </div>
        {isAdmin && (
          <Button onClick={() => { setEditing(null); setForm({ name: "", email: "", pin: "", role: "staff", phone: "" }); setShowForm(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Staff
          </Button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {staffList.map((s) => (
          <Card key={s.id} className={s.status === "inactive" ? "opacity-60" : ""}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {s.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.email}</p>
                  </div>
                </div>
                <Badge variant={s.status === "active" ? "default" : "secondary"}>{s.status}</Badge>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant="outline" className="capitalize">{s.role}</Badge>
                {s.phone && <span className="text-xs text-muted-foreground">{s.phone}</span>}
              </div>
              {isAdmin && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(s)}>
                    <Pencil className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  {s.status === "active" && s.id !== currentStaff.id && (
                    <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleDeactivate(s.id)}>
                      <UserX className="w-3 h-3 mr-1" />
                      Nonaktifkan
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Staff" : "Tambah Staff Baru"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Nama *</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Email *</label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">PIN {editing ? "(kosongkan jika tidak diubah)" : "*"}</label>
              <Input value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} maxLength={4} placeholder="4 digit" />
            </div>
            <div>
              <label className="text-sm font-medium">Role</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {["admin", "manager", "staff"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setForm({ ...form, role: r })}
                    className={`p-2 text-sm rounded-lg border capitalize ${
                      form.role === r ? "border-primary bg-primary/5 font-medium" : "hover:bg-gray-50"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">No. HP</label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={loading || !form.name || !form.email}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editing ? "Simpan" : "Tambah"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
