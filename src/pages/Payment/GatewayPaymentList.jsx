import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import * as XLSX from "xlsx";
import PaymentFilter from "./PaymentFilter";
import {
  getGatewayFailedPayments,
  getUnconfirmedGatewayPayments,
} from "../../service/payment";
import PaymentListSummary from "./PaymentListSummary";

const ITEMS_PER_PAGE = 20;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN");
};

const getInvoiceNumber = (payment) =>
  payment.invoiceNumber ||
  payment.invoiceId?.invoiceNumber ||
  payment.ReceiptNo ||
  "—";

const getAmount = (payment) =>
  Number(payment.amountToBePaid ?? payment.amount ?? payment.totalAmount ?? 0);

export default function GatewayPaymentList({ listType }) {
  const isFailedList = listType === "failed";
  const title = isFailedList ? "Failed Payment List" : "Unconfirmed Payment List";
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ count: 0, amount: 0 });
  const [searchParams, setSearchParams] = useState(new URLSearchParams());

  const fetchPayments = useCallback(
    async (params, resetPage = true) => {
      setLoading(true);
      try {
        const query = params.toString();
        const result = isFailedList
          ? await getGatewayFailedPayments(query)
          : await getUnconfirmedGatewayPayments(query);
        setPayments(result.data);
        setTotal(result.total);
        setSummary(result.summary || { count: result.total, amount: 0 });
        if (resetPage) setCurrentPage(1);
      } catch (error) {
        toast.error(error.message || `Failed to fetch ${title.toLowerCase()}`);
        setPayments([]);
        setTotal(0);
        setSummary({ count: 0, amount: 0 });
      } finally {
        setLoading(false);
      }
    },
    [isFailedList, title]
  );

  useEffect(() => {
    fetchPayments(searchParams);
  }, [fetchPayments, searchParams]);

  useEffect(() => {
    if (isFailedList) return undefined;
    const intervalId = window.setInterval(
      () => fetchPayments(searchParams, false),
      15000
    );
    return () => window.clearInterval(intervalId);
  }, [fetchPayments, isFailedList, searchParams]);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentPayments = payments.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const downloadExcel = () => {
    if (!payments.length) {
      toast.info("No data to export");
      return;
    }

    const rows = payments.map((payment, index) => {
      const general = payment.userId?.generalInformation || {};
      return {
        "S.No": index + 1,
        Username: general.username || general.name || "—",
        "User ID": general.UserId || "—",
        // "Reseller ID": payment.resellerId || "—",
        "Invoice No": getInvoiceNumber(payment),
        Amount: getAmount(payment),
        "Payment Mode": payment.PaymentMode || "Online",
        "Payment Date": formatDate(payment.PaymentDate || payment.createdAt),
        "Pay By": payment.payBy || "—",
        "Order ID": payment.orderId || payment.transactionNo || "—",
        // "Gateway Status": payment.gatewayOrderStatus || "—",
        "Payment Status": payment.paymentStatus || "—",
      };
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(rows),
      isFailedList ? "Failed Payments" : "Unconfirmed Payments"
    );
    XLSX.writeFile(
      workbook,
      `${isFailedList ? "Failed" : "Unconfirmed"}_Payments_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`
    );
  };

  if (loading && payments.length === 0) {
    return <p className="p-6 text-gray-600">Loading payments...</p>;
  }

  return (
    <div className="p-6 flex min-h-screen flex-col">
      <PaymentFilter setSearchParams={setSearchParams} />

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          {/* {!isFailedList && (
            <p className="mt-1 text-xs text-gray-500">
              This list refreshes automatically while CCAvenue confirms payment status.
            </p>
          )} */}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PaymentListSummary
            countLabel={isFailedList ? "Failed" : "Unconfirmed"}
            count={summary.count}
            amountLabel="Amount"
            amount={summary.amount}
            color={isFailedList ? "red" : "orange"}
          />
          <button
            type="button"
            onClick={downloadExcel}
            disabled={loading || payments.length === 0}
            className="rounded-md bg-green-600 px-5 py-2 font-medium text-white shadow transition hover:bg-green-700 disabled:opacity-50"
          >
            Download Excel
          </button>
        </div>
      </div>

      <div className="mb-4 text-sm text-gray-500">
        Showing {total ? startIndex + 1 : 0}–
        {Math.min(startIndex + ITEMS_PER_PAGE, total)} of {total} payments
      </div>

      <div className="flex-grow overflow-x-auto rounded-md border bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b bg-blue-50 text-gray-700">
            <tr>
              <th className="border px-3 py-2 text-center">S.NO</th>
              <th className="border px-3 py-2 text-center">USER ID</th>
              {/* <th className="border px-3 py-2 text-center">RESELLER ID</th> */}
              <th className="border px-3 py-2 text-center">INVOICE NO</th>
              <th className="border px-3 py-2 text-center">AMOUNT</th>
              <th className="border px-3 py-2 text-center">MODE</th>
              <th className="border px-3 py-2 text-center">PAYMENT DATE</th>
              <th className="border px-3 py-2 text-center">PAY BY</th>
              <th className="border px-3 py-2 text-center">ORDER ID</th>
              {/* <th className="border px-3 py-2 text-center">GATEWAY STATUS</th> */}
              <th className="border px-3 py-2 text-center">PAYMENT STATUS</th>
            </tr>
          </thead>
          <tbody>
            {currentPayments.length ? (
              currentPayments.map((payment, index) => {
                const general = payment.userId?.generalInformation || {};
                const status = payment.paymentStatus || "Unknown";
                return (
                  <tr key={`${payment.orderId || "payment"}-${payment._id}`} className="hover:bg-gray-50">
                    <td className="border px-3 py-2 text-center">
                      {startIndex + index + 1}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      <div className="font-semibold text-blue-700">
                        {general.username || general.name || "—"}
                      </div>
                      <div className="text-xs text-gray-600">
                        {general.UserId || "—"}
                      </div>
                    </td>
                    {/* <td className="border px-3 py-2 text-center">
                      {payment.resellerId || "—"}
                    </td> */}
                    <td className="border px-3 py-2 text-center text-blue-600">
                      {getInvoiceNumber(payment)}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      ₹{getAmount(payment).toLocaleString("en-IN")}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      {payment.PaymentMode || "Online"}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      {formatDate(payment.PaymentDate || payment.createdAt)}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      {general.username  || "—"}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      {payment.orderId || payment.transactionNo || "—"}
                    </td>
                    {/* <td className="border px-3 py-2 text-center">
                      {payment.gatewayOrderStatus || "—"}
                    </td> */}
                    <td className="border px-3 py-2 text-center">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          status === "Failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="11" className="py-8 text-center text-gray-500">
                  No {isFailedList ? "failed" : "unconfirmed"} payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {total > ITEMS_PER_PAGE && (
        <div className="mt-6 flex items-center justify-center gap-6 pb-4">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={currentPage === 1}
            className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
          >
            ← Previous
          </button>
          <span className="text-sm font-medium text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() =>
              setCurrentPage((page) => Math.min(totalPages, page + 1))
            }
            disabled={currentPage === totalPages}
            className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
