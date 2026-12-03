const formatAmount = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function PaymentListSummary({
  countLabel,
  count,
  amountLabel,
  amount,
  color = "blue",
}) {
  const colorClasses = {
    blue: "border-blue-200 bg-blue-50 text-blue-800",
    green: "border-green-200 bg-green-50 text-green-800",
    orange: "border-orange-200 bg-orange-50 text-orange-800",
    red: "border-red-200 bg-red-50 text-red-800",
    yellow: "border-yellow-200 bg-yellow-50 text-yellow-800",
  };

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border px-3 py-1.5 text-xs ${colorClasses[color]}`}>
      <span className="font-semibold">
        {countLabel}: {Number(count || 0).toLocaleString("en-IN")}
      </span>
      <span className="hidden h-4 border-l border-current opacity-30 sm:block" />
      <span className="font-semibold">
        {amountLabel}: {formatAmount(amount)}
      </span>
    </div>
  );
}
