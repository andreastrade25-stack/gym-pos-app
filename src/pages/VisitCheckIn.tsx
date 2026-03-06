import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, UserCheck, LogOut, Clock, Users, Loader2, Check, X } from "lucide-react";

export default function VisitCheckIn({ staff }: { staff: any }) {
  const [memberCode, setMemberCode] = useState("");
  const [searchResult, setSearchResult] = useState<any>(null);
  const [todayVisits, setTodayVisits] = useState<any[]>([]);
  const [visitStats, setVisitStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    api.getTodayVisits().then(setTodayVisits);
    api.getVisitStats().then(setVisitStats);
  };

  const handleSearch = async () => {
    if (!memberCode.trim()) return;
    setLoading(true);
    try {
      const member = await api.getMemberByCode(memberCode.toUpperCase());
      setSearchResult(member);
      setMessage(null);
    } catch (e: any) {
      setSearchResult(null);
      setMessage({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!searchResult) return;
    setLoading(true);
    try {
      await api.checkIn({ member_id: searchResult.id, checked_in_by: staff.id });
      setMessage({ type: "success", text: `${searchResult.name} berhasil check-in!` });
      setSearchResult(null);
      setMemberCode("");
      loadData();
    } catch (e: any) {
      setMessage({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async (visitId: number) => {
    await api.checkOut(visitId);
    setMessage({ type: "success", text: "Check-out berhasil!" });
    loadData();
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      {visitStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Hari Ini", value: visitStats.today, icon: UserCheck, color: "text-blue-600" },
            { label: "Sedang Di Gym", value: visitStats.active_now, icon: Users, color: "text-green-600" },
            { label: "Minggu Ini", value: visitStats.this_week, icon: Clock, color: "text-orange-600" },
            { label: "Bulan Ini", value: visitStats.this_month, icon: Clock, color: "text-purple-600" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`w-8 h-8 ${s.color}`} />
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {message && (
        <div
          className={`p-4 rounded-lg flex items-center gap-2 ${
            message.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.type === "success" ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Check-in Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Check-In Member</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Kode member (MBR-001)"
                  value={memberCode}
                  onChange={(e) => setMemberCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-9"
                />
              </div>
              <Button onClick={handleSearch} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Cari"}
              </Button>
            </div>

            {searchResult && (
              <div className="p-4 border rounded-lg space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg">{searchResult.name}</p>
                    <p className="text-sm text-muted-foreground">{searchResult.member_code}</p>
                  </div>
                  <Badge variant={searchResult.status === "active" ? "default" : "destructive"}>
                    {searchResult.status}
                  </Badge>
                </div>

                {searchResult.phone && <p className="text-sm">HP: {searchResult.phone}</p>}

                {searchResult.active_membership ? (
                  <div className="p-3 bg-green-50 rounded-lg text-sm">
                    <p className="font-medium text-green-700">Membership Aktif</p>
                    <p>{searchResult.active_membership.plan_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Berakhir: {searchResult.active_membership.end_date}
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-red-50 rounded-lg text-sm text-red-700 font-medium">
                    Tidak ada membership aktif
                  </div>
                )}

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCheckIn}
                  disabled={loading || !searchResult.active_membership}
                >
                  <UserCheck className="w-4 h-4 mr-2" />
                  Check-In
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Visits */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kunjungan Hari Ini ({todayVisits.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {todayVisits.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Belum ada kunjungan hari ini</p>
              ) : (
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2 font-medium">Member</th>
                        <th className="text-left p-2 font-medium">Kode</th>
                        <th className="text-left p-2 font-medium">Check-In</th>
                        <th className="text-left p-2 font-medium">Check-Out</th>
                        <th className="text-left p-2 font-medium">Staff</th>
                        <th className="p-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayVisits.map((v) => (
                        <tr key={v.id} className="border-b hover:bg-gray-50">
                          <td className="p-2 font-medium">{v.member_name}</td>
                          <td className="p-2 text-muted-foreground">{v.member_code}</td>
                          <td className="p-2">{new Date(v.check_in_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</td>
                          <td className="p-2">
                            {v.check_out_time
                              ? new Date(v.check_out_time).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                              : <Badge variant="secondary" className="bg-green-100 text-green-700">Masih di gym</Badge>}
                          </td>
                          <td className="p-2 text-muted-foreground">{v.staff_name}</td>
                          <td className="p-2">
                            {!v.check_out_time && (
                              <Button size="sm" variant="outline" onClick={() => handleCheckOut(v.id)}>
                                <LogOut className="w-3 h-3 mr-1" />
                                Out
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
