interface Props {
  total: number;
  onSelect: (amount: number) => void;
}

const denominations = [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000];

export default function DenominationSelector({ total, onSelect }: Props) {
  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  // Quick amounts based on total
  const quickAmounts = denominations.filter((d) => d >= total).reverse();
  // Also add the exact amount
  if (!quickAmounts.includes(total)) quickAmounts.unshift(total);

  return (
    <div>
      <label className="text-sm font-medium">Uang Diterima</label>
      <div className="grid grid-cols-3 gap-2 mt-1">
        {quickAmounts.map((amount) => (
          <button
            key={amount}
            onClick={() => onSelect(amount)}
            className="p-2 text-xs font-medium rounded-lg border hover:bg-gray-50 active:bg-gray-100 transition-colors"
          >
            {formatCurrency(amount)}
          </button>
        ))}
      </div>
    </div>
  );
}
