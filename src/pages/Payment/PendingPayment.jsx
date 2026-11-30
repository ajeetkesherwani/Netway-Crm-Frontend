import React, { useEffect, useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import PaymentFilter from "./PaymentFilter";
import { getFilteredPayments, receivePayment, updatePendingPayment } from "../../service/payment";
import * as XLSX from "xlsx";
import { FaEllipsisV, FaEdit } from "react-icons/fa";

export default function PendingPaymentList() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useState(new URLSearchParams());
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [receivedAmount, setReceivedAmount] = useState("");
  const [receivedMode, setReceivedMode] = useState("");
  const [transactionNo, setTransactionNo] = useState("");
  const [receiving, setReceiving] = useState(false);

  // ── Edit pending payment state ──
  const [editingPayment, setEditingPayment] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const itemsPerPage = 15;

  const fetchPayments = useCallback(async (params) => {
    setLoading(true);
    try {
      // Always force paymentStatus=Pending, no matter what user tries
      const finalParams = new URLSearchParams(params);
      finalParams.set("paymentStatus", "Pending");

      const res = await getFilteredPayments(finalParams.toString());
      const data = res.data || [];
      const count = res.total || data.length;

      setPayments(data);
      setTotal(count);
      setCurrentPage(1);
    } catch (err) {
      toast.error(err.message || "Failed to fetch pending payments");
      setPayments([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // On first load: set default to Pending
  useEffect(() => {
    if (searchParams.toString() === "") {
      const defaultParams = new URLSearchParams();
      defaultParams.set("paymentStatus", "Pending");
      setSearchParams(defaultParams);
    }
  }, [searchParams]);

  // Re-fetch whenever searchParams change (from filter)
  useEffect(() => {
    fetchPayments(searchParams);
  }, [searchParams, fetchPayments]);

  // Pagination
  const totalPages = Math.ceil(total / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentPayments = payments.slice(startIndex, startIndex + itemsPerPage);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const openReceiveDialog = (payment) => {
    setSelectedPayment(payment);
    setReceivedAmount(
      String(payment.amountToBePaid || Math.max(0, -Number(payment.dueAmount || 0)) || "")
    );
    setReceivedMode(payment.PaymentMode || "Cash");
    setTransactionNo(payment.transactionNo || "");
    setOpenMenuId(null);
  };

  const handleReceivePayment = async (event) => {
    event.preventDefault();
    const amount = Number(receivedAmount);
    if (!Number.isFinite(amount) || amount <= 0 || !receivedMode) {
      toast.error("Enter a valid amount and payment mode");
      return;
    }

    setReceiving(true);
    try {
      await receivePayment(selectedPayment._id, {
        amountToBePaid: amount,
        paymentMode: receivedMode,
        transactionNo,
        paymentDate: new Date().toISOString(),
      });
      toast.success("Payment received and added to the user's wallet");
      setSelectedPayment(null);
      await fetchPayments(searchParams);
    } catch (err) {
      toast.error(err.message || "Failed to confirm payment");
    } finally {
      setReceiving(false);
    }
  };

  // ── Open edit dialog prefilled ──
  const openEditDialog = (payment) => {
    const date = new Date(payment.PaymentDate || payment.createdAt);
    const dateValue = Number.isNaN(date.getTime())
      ? ""
      : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    setEditingPayment(payment);
    setEditForm({
      amountToBePaid: String(payment.amountToBePaid ?? ""),
      paymentMode: payment.PaymentMode || "",
      paymentDate: dateValue,
      transactionNo: payment.transactionNo || "",
      comment: payment.comment || "",
      fullPaid: Boolean(payment.fullPaid),
    });
    setOpenMenuId(null);
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    if (!editingPayment || !editForm) return;
    setSavingEdit(true);
    try {
      await updatePendingPayment(editingPayment._id, {
        amountToBePaid: Number(editForm.amountToBePaid),
        paymentMode: editForm.paymentMode,
        paymentDate: editForm.paymentDate,
        transactionNo: editForm.transactionNo,
        comment: editForm.comment,
        fullPaid: editForm.fullPaid,
      });
      toast.success("Payment updated");
      setEditingPayment(null);
      setEditForm(null);
      await fetchPayments(searchParams);
    } catch (err) {
      toast.error(err.message || "Failed to update payment");
    } finally {
      setSavingEdit(false);
    }
  };

  // Excel Download - Only Pending
  const handleDownloadExcel = () => {
    if (payments.length === 0) {
      toast.info("No data to export");
      return;
    }

    const exportData = payments.map((item, index) => {
      const user = item.userId?.generalInformation || {};
      return {
        "S.No": index + 1,
        "Username": user.username || "—",
        "Name": user.name || "N/A",
        "Invoice No": item.ReceiptNo || "—",
        "Expected Amount": item.amountToBePaid || Math.max(0, -Number(item.dueAmount || 0)),
        "Wallet Balance After Payment": item.dueAmount || 0,
        "Payment Mode": item.PaymentMode || "Online",
        "Payment Date": new Date(item.createdAt || item.PaymentDate).toLocaleDateString("en-IN"),
        "Payment Time": new Date(item.createdAt || item.PaymentDate).toLocaleTimeString("en-IN"),
        // "Recharge Date": new Date(item.createdAt || item.PaymentDate).toLocaleDateString("en-IN"),
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pending Payments");

    ws["!cols"] = [
      { wch: 8 }, { wch: 20 }, { wch: 25 }, { wch: 15 },
      { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
      { wch: 15 }, { wch: 15 },
    ];

    const today = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Pending_Payments_${today}.xlsx`);

    toast.success("Excel downloaded successfully!");
  };

  if (loading && payments.length === 0) {
    return <p className="p-6 text-gray-600">Loading pending payments...</p>;
  }

  return (
    <div className="p-6 flex flex-col min-h-screen">
      {/* Advanced Filter Panel - Works only on Pending payments */}
      <PaymentFilter setSearchParams={setSearchParams} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Pending Payment List
        </h2>

        <button
          onClick={handleDownloadExcel}
          disabled={loading || payments.length === 0}
          className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md shadow flex items-center justify-center gap-2 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download Excel
        </button>
      </div>

      {/* Count Info */}
      <div className="text-sm text-gray-500 mb-4">
        Showing {payments.length > 0 ? startIndex + 1 : 0}–
        {Math.min(startIndex + itemsPerPage, payments.length)} of {total} pending payments
      </div>

      {/* Table - Yellow Theme */}
      <div className="flex-grow overflow-x-auto border rounded-md bg-white shadow-sm">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-yellow-50 text-gray-700 border-b">
            <tr>
              <th className="px-3 py-2 border text-center">S.NO</th>
              <th className="px-3 py-2 border text-center">USER / LINK ID</th>
              <th className="px-3 py-2 border text-center">INVOICE NO</th>
              <th className="px-3 py-2 border text-center">EXPECTED AMOUNT</th>
              <th className="px-3 py-2 border text-center">WALLET BALANCE</th>
              <th className="px-3 py-2 border text-center">MODE</th>
              <th className="px-3 py-2 border text-center">PAYMENT DATE</th>
              <th className="px-3 py-2 border text-center">ACTION</th>
              {/* <th className="px-3 py-2 border text-center">RECHARGE DATE</th> */}
            </tr>
          </thead>

          <tbody>
            {currentPayments.length > 0 ? (
              currentPayments.map((item, index) => {
                const user = item.userId?.generalInformation || {};
                return (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="border px-3 py-2 text-center font-medium">
                      {startIndex + index + 1}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      <div className="font-semibold text-blue-700">
                        {user.username || "—"}
                      </div>
                      <div className="text-gray-700 text-xs">
                        {user.name || "N/A"}
                      </div>
                    </td>

                    <td className="border px-3 py-2 text-center text-blue-600">
                      {item.ReceiptNo || "—"}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      ₹{item.amountToBePaid || Math.max(0, -Number(item.dueAmount || 0))}
                    </td>

                    <td className="border px-3 py-2 text-center text-red-600 font-semibold">
                      ₹{item.dueAmount || 0}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      {item.PaymentMode || "Online"}
                    </td>
                    <td className="border px-3 py-2 text-center">
                      {new Date(item.createdAt || item.PaymentDate).toLocaleDateString("en-IN")}{" "}
                      <br />
                      <span className="text-xs text-gray-500">
                        {new Date(item.createdAt || item.PaymentDate).toLocaleTimeString("en-IN")}
                      </span>
                    </td>
                    <td className="border px-3 py-2 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${item.ReceiptNo}`}
                        onClick={() =>
                          setOpenMenuId(openMenuId === item._id ? null : item._id)
                        }
                        className="rounded p-2 text-gray-700 hover:bg-gray-100"
                      >
                        <FaEllipsisV />
                      </button>
                      {openMenuId === item._id && (
                        <div className="absolute right-2 top-10 z-20 w-36 rounded border bg-white py-1 text-left shadow-lg">
                          <button
                            type="button"
                            onClick={() => openReceiveDialog(item)}
                            className="w-full px-3 py-2 text-sm text-green-700 hover:bg-green-50"
                          >
                            Pay Now
                          </button>
                        
                        </div>
                      )}
                    </td>
{/* 
                    <td className="border px-3 py-2 text-center">
                      {new Date(item.createdAt || item.PaymentDate).toLocaleDateString("en-IN")}
                    </td> */}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="text-center py-8 text-gray-500">
                  No pending payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination - Yellow Buttons */}
      {total > itemsPerPage && (
        <div className="mt-6 flex justify-center items-center gap-6 pb-4">
          <button
            onClick={handlePrev}
            disabled={currentPage === 1}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
              currentPage === 1
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-yellow-600 text-white hover:bg-yellow-700"
            }`}
          >
            ← Previous
          </button>

          <div className="text-sm font-medium text-gray-700">
            Page {currentPage} of {totalPages}
          </div>

          <button
            onClick={handleNext}
            disabled={currentPage === totalPages}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
              currentPage === totalPages
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-yellow-600 text-white hover:bg-yellow-700"
            }`}
          >
            Next →
          </button>
        </div>
      )}
      {/* ── Edit Pending Payment Modal ── */}
      {editingPayment && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleEditSubmit}
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
          >
            <h3 className="mb-1 text-lg font-semibold text-gray-800">Edit Pending Payment</h3>
            <p className="mb-5 text-sm text-gray-600">Receipt: {editingPayment.ReceiptNo}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-gray-700">
                Amount
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={editForm.amountToBePaid}
                  onChange={(e) => setEditForm({ ...editForm, amountToBePaid: e.target.value })}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Payment mode
                <input
                  type="text"
                  required
                  value={editForm.paymentMode}
                  onChange={(e) => setEditForm({ ...editForm, paymentMode: e.target.value })}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Payment date
                <input
                  type="date"
                  required
                  value={editForm.paymentDate}
                  onChange={(e) => setEditForm({ ...editForm, paymentDate: e.target.value })}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Transaction / cheque number
                <input
                  type="text"
                  value={editForm.transactionNo}
                  onChange={(e) => setEditForm({ ...editForm, transactionNo: e.target.value })}
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
            </div>
            <label className="mt-4 block text-sm font-medium text-gray-700">
              Comment
              <textarea
                rows={3}
                value={editForm.comment}
                onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={editForm.fullPaid}
                onChange={(e) => setEditForm({ ...editForm, fullPaid: e.target.checked })}
              />
              Full amount to be paid
            </label>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => { setEditingPayment(null); setEditForm(null); }}
                className="rounded border border-gray-300 px-4 py-2 text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleReceivePayment}
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
          >
            <h3 className="mb-1 text-lg font-semibold text-gray-800">Confirm payment received</h3>
            <p className="mb-5 text-sm text-gray-600">
              Receipt: {selectedPayment.ReceiptNo}
            </p>
            <label className="mb-3 block text-sm font-medium text-gray-700">
              Amount received
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={receivedAmount}
                onChange={(event) => setReceivedAmount(event.target.value)}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="mb-3 block text-sm font-medium text-gray-700">
              Payment mode
              <input
                type="text"
                required
                value={receivedMode}
                onChange={(event) => setReceivedMode(event.target.value)}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="mb-5 block text-sm font-medium text-gray-700">
              Transaction / cheque number
              <input
                type="text"
                value={transactionNo}
                onChange={(event) => setTransactionNo(event.target.value)}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={receiving}
                onClick={() => setSelectedPayment(null)}
                className="rounded border border-gray-300 px-4 py-2 text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={receiving}
                className="rounded bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                {receiving ? "Saving..." : "Confirm received"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}