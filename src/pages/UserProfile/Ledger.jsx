import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { getUserLedger } from "../../service/userLedger";

const formatMoney = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-IN");
};

const getCreatorName = (creator) => {
  if (!creator || typeof creator !== "object") return "—";
  return (
    creator.name ||
    creator.adminName ||
    creator.staffName ||
    creator.resellerName ||
    creator.lcoName ||
    creator.generalInformation?.name ||
    "—"
  );
};

export default function UserLedger() {
  const { id } = useParams();
  const [entries, setEntries] = useState([]);
  const [totals, setTotals] = useState({
    invoiceAmount: 0,
    paidAmount: 0,
    balance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchLedger = async () => {
      setLoading(true);
      try {
        const result = await getUserLedger(id);
        if (active) {
          setEntries(result?.entries || []);
          setTotals(result?.totals || {
            invoiceAmount: 0,
            paidAmount: 0,
            balance: 0,
          });
        }
      } catch (error) {
        if (active) {
          setEntries([]);
          toast.error(error.message || "Failed to load customer ledger");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) fetchLedger();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-5">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-gray-800">Customer Ledger</h2>
        <p className="mt-1 text-sm text-gray-500">
          Invoices and recorded payments. Pending payments are included in the balance.
        </p>
      </div>

      {/* <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Invoice Amount</div>
          <div className="mt-1 text-lg font-semibold text-gray-800">
            {formatMoney(totals.invoiceAmount)}
          </div>
        </div> 
        <div className="rounded-md border bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Payments Counted</div>
          <div className="mt-1 text-lg font-semibold text-green-700">
            {formatMoney(totals.paidAmount)}
          </div>
        </div>
        <div className="rounded-md border bg-white p-4 shadow-sm">
          <div className="text-sm text-gray-500">Remaining Balance</div>
          <div className="mt-1 text-lg font-semibold text-red-700">
            {formatMoney(totals.balance)}
          </div>
        </div>
      </div> */}

      <div className="overflow-x-auto rounded-md border bg-white shadow-sm">
        <table className="w-full min-w-[1250px] border-collapse text-left text-sm">
          <thead className="bg-gray-100 text-xs uppercase text-gray-700">
            <tr>
              <th className="border px-3 py-3">Entry Type</th>
              <th className="border px-3 py-3">Invoice / Receipt No.</th>
              <th className="border px-3 py-3">B/R Date</th>
              <th className="border px-3 py-3">Package Name</th>
              <th className="border px-3 py-3">Invoice / Deposit Amount</th>
              <th className="border px-3 py-3">Mode</th>
              <th className="border px-3 py-3">Paid</th>
              <th className="border px-3 py-3">Payment Status</th>
              <th className="border px-3 py-3">Balance</th>
              <th className="border px-3 py-3">Cheque / Transaction No.</th>
              <th className="border px-3 py-3">Created By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-gray-500">
                  Loading ledger...
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-gray-500">
                  No ledger entries found for this customer.
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const isInvoice = entry.entryType === "Invoice";
                const paidAmount = Number(entry.paidAmount || 0) *
                  (!isInvoice && entry.transactionType === "Debit" ? -1 : 1);
                return (
                  <tr key={`${entry.sourceType}-${entry.sourceId}`} className="hover:bg-gray-50">
                    <td className="border px-3 py-3 font-medium text-gray-800">
                      {isInvoice ? "Invoice" : `Payment (${entry.transactionType || "Credit"})`}
                    </td>
                    <td className="border px-3 py-3 text-blue-700">
                      {isInvoice
                        ? entry.invoiceNumber || "—"
                        : entry.receiptNumber || "—"}
                    </td>
                    <td className="border px-3 py-3 text-gray-600">{formatDate(entry.entryDate)}</td>
                    <td className="border px-3 py-3 text-gray-700">{entry.packageName || "—"}</td>
                    <td className="border px-3 py-3">
                      {formatMoney(isInvoice ? entry.invoiceAmount : entry.depositAmount)}
                    </td>
                    <td className="border px-3 py-3 text-gray-600">{entry.paymentMode || "—"}</td>
                    <td className="border px-3 py-3">{formatMoney(paidAmount)}</td>
                    <td className="border px-3 py-3 text-gray-600">{entry.paymentStatus || "—"}</td>
                    <td className="border px-3 py-3 font-medium">{formatMoney(entry.balanceAfter)}</td>
                    <td className="border px-3 py-3 text-gray-600">{entry.transactionNo || "—"}</td>
                    <td className="border px-3 py-3 text-gray-700">
                      <div>{getCreatorName(entry.createdById)}</div>
                      {entry.createdByRole && (
                        <div className="text-xs text-gray-500">{entry.createdByRole}</div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
