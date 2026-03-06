import { useState } from "react";
import { Dumbbell, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

interface LoginPageProps {
  onLogin: (staff: any) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePinInput = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError("");
      if (newPin.length === 4) {
        submitPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError("");
  };

  const submitPin = async (p: string) => {
    setLoading(true);
    try {
      const data = await api.login(p);
      onLogin(data.staff);
    } catch (e: any) {
      setError(e.message || "Login gagal");
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm mx-4">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Gym Staff POS</h1>
          <p className="text-gray-500 mt-1">Masukkan PIN untuk login</p>
        </div>

        {/* PIN dots */}
        <div className="flex justify-center gap-4 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-colors ${
                i < pin.length ? "bg-blue-600" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-center text-red-500 text-sm mb-4">{error}</p>
        )}

        {loading && (
          <div className="flex justify-center mb-4">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              onClick={() => handlePinInput(String(n))}
              disabled={loading}
              className="h-14 rounded-xl text-xl font-semibold bg-gray-50 hover:bg-gray-100 active:bg-gray-200 transition-colors disabled:opacity-50"
            >
              {n}
            </button>
          ))}
          <div />
          <button
            onClick={() => handlePinInput("0")}
            disabled={loading}
            className="h-14 rounded-xl text-xl font-semibold bg-gray-50 hover:bg-gray-100 active:bg-gray-200 transition-colors disabled:opacity-50"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="h-14 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 active:bg-red-100 transition-colors disabled:opacity-50"
          >
            Hapus
          </button>
        </div>

        <div className="mt-6 text-center text-xs text-gray-400">
          <p>Demo PIN: 1234 (Admin) | 5678 (Manager) | 9012 (Staff)</p>
        </div>
      </div>
    </div>
  );
}
