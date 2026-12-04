import React, { useEffect, useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import PaymentFilter from "./PaymentFilter";
import { deletePayment, getFilteredPayments, receivePayment, updatePendingPayment } from "../../service/payment";
import PaymentListSummary from "./PaymentListSummary";
import * as XLSX from "xlsx";
import { FaEllipsisV, FaEdit, FaEye, FaTrashAlt } from "react-icons/fa";

const getAddedBy = (item) => {
  const creator =
    item.addedById && typeof item.addedById === "object"
      ? item.addedById
      : {};
  return {
    name:
      item.addedByName ||
      creator.staffName ||
      creator.adminName ||
      creator.resellerName ||
      creator.lcoName ||
      creator.name ||
      "—",
    role: item.addedByRole || item.addedByType || "",
  };
};

export default function PendingPaymentList() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ count: 0, amount: 0 });
  const [searchParams, setSearchParams] = useState(new URLSearchParams());
  const [openMenuId, setOpenMenuId] = useState(null);
  const [acceptingPaymentId, setAcceptingPaymentId] = useState(null);
  const [deletingPaymentId, setDeletingPaymentId] = useState(null);
  const [viewingPayment, setViewingPayment] = useState(null);

  // ── Edit pending payment state ──
  const [editingPayment, setEditingPayment] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const itemsPerPage = 20;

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
      setSummary(res.summary || { count, amount: 0 });
      setCurrentPage(1);
    } catch (err) {
      toast.error(err.message || "Failed to fetch pending payments");
      setPayments([]);
      setTotal(0);
      setSummary({ count: 0, amount: 0 });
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
  const projectedWalletBalance = editForm
    ? Number(editForm.walletBalance || 0) +
      Number(editForm.amountToBePaid || 0) *
        (editForm.transactionType === "Debit" ? -1 : 1) -
      Number(editForm.walletAdjustmentEffect || 0)
    : 0;

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handleAcceptPayment = async (payment) => {
    const amount = Number(
      payment.amountToBePaid || Math.max(0, -Number(payment.dueAmount || 0))
    );
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("This payment has no valid amount to accept");
      return;
    }
    if (
      !window.confirm(
        `Accept payment of ₹${amount.toLocaleString("en-IN")} for receipt ${payment.ReceiptNo}?`
      )
    ) {
      return;
    }

    setAcceptingPaymentId(payment._id);
    setOpenMenuId(null);
    try {
      await receivePayment(payment._id, {
        amountToBePaid: amount,
        paymentMode: payment.PaymentMode || "Cash",
        transactionNo: payment.transactionNo || "",
      });
      toast.success("Payment accepted successfully");
      await fetchPayments(searchParams);
    } catch (err) {
      toast.error(err.message || "Failed to accept payment");
    } finally {
      setAcceptingPaymentId(null);
    }
  };

  const handleDeletePayment = async (payment) => {
    if (
      !window.confirm(
        `Delete receipt ${payment.ReceiptNo || "for this payment"}? This cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingPaymentId(payment._id);
    setOpenMenuId(null);
    try {
      await deletePayment(payment._id);
      toast.success("Payment deleted successfully");
      await fetchPayments(searchParams);
    } catch (err) {
      toast.error(err.message || "Failed to delete payment");
    } finally {
      setDeletingPaymentId(null);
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
      walletBalance: Number(payment.userId?.walletBalance || 0),
      walletCreditedAmount: Number(
        payment.walletCreditedAmount ?? payment.amountToBePaid ?? 0
      ),
      transactionType:
        payment.transactionType || payment.walletCreditedType || "Credit",
      walletCreditedType:
        payment.walletCreditedType || payment.transactionType || "Credit",
      walletAdjustmentEffect: Number(payment.walletAdjustmentEffect || 0),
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
        transactionType: editForm.transactionType,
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
      const addedBy = getAddedBy(item);
      return {
        "S.No": index + 1,
        "Username": user.username || "—",
        "Name": user.name || "N/A",
        "Invoice No": item.ReceiptNo || "—",
        "Expected Amount": item.amountToBePaid || Math.max(0, -Number(item.dueAmount || 0)),
        "Wallet Balance After Payment": item.dueAmount || 0,
        "Payment Mode": item.PaymentMode || "Online",
        "Added By": addedBy.role ? `${addedBy.name} (${addedBy.role})` : addedBy.name,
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

        <div className="flex flex-wrap items-center gap-3">
          <PaymentListSummary
            countLabel="Pending"
            count={summary.count}
            amountLabel="Amount to hand over"
            amount={summary.amount}
            color="yellow"
          />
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
              <th className="px-3 py-2 border text-center">ADDED BY</th>
              <th className="px-3 py-2 border text-center">ACTION</th>
              {/* <th className="px-3 py-2 border text-center">RECHARGE DATE</th> */}
            </tr>
          </thead>

          <tbody>
            {currentPayments.length > 0 ? (
              currentPayments.map((item, index) => {
                const user = item.userId?.generalInformation || {};
                const addedBy = getAddedBy(item);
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
                    <td className="border px-3 py-2 text-center">
                      <div>{addedBy.name}</div>
                      {addedBy.role && (
                        <div className="text-xs text-gray-500">{addedBy.role}</div>
                      )}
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
                            onClick={() => {
                              setViewingPayment(item);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <FaEye /> View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditDialog(item)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-blue-700 hover:bg-blue-50"
                          >
                            <FaEdit /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={acceptingPaymentId === item._id}
                            onClick={() => handleAcceptPayment(item)}
                            className="w-full px-3 py-2 text-sm text-green-700 hover:bg-green-50 disabled:opacity-50"
                          >
                            {acceptingPaymentId === item._id
                              ? "Accepting..."
                              : "Accept Payment"}
                          </button>
                          <button
                            type="button"
                            disabled={deletingPaymentId === item._id}
                            onClick={() => handleDeletePayment(item)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            <FaTrashAlt />
                            {deletingPaymentId === item._id ? "Deleting..." : "Delete"}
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
                <td colSpan="9" className="text-center py-8 text-gray-500">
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
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-gray-700">
                Current Wallet Balance
                <input
                  type="text"
                  readOnly
                  value={`₹${Number(editForm.walletBalance || 0).toLocaleString("en-IN")}`}
                  className="mt-1 w-full rounded border border-gray-300 bg-gray-50 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Type
                <select
                  value={editForm.transactionType}
                  onChange={(e) =>
                    setEditForm({ ...editForm, transactionType: e.target.value })
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                >
                  <option value="Credit">Credit</option>
                  <option value="Debit">Debit</option>
                </select>
              </label>
              <label className="text-sm font-medium text-gray-700">
                Wallet Balance After Save
                <input
                  type="text"
                  readOnly
                  value={`₹${projectedWalletBalance.toLocaleString("en-IN")}`}
                  className="mt-1 w-full rounded border border-gray-300 bg-gray-50 px-3 py-2"
                />
              </label>
            </div>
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
      {viewingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="pending-payment-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 id="pending-payment-details-title" className="text-lg font-semibold text-gray-800">
                  Receipt Details
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Receipt: {viewingPayment.ReceiptNo || "—"}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close receipt details"
                onClick={() => setViewingPayment(null)}
                className="rounded px-2 py-1 text-xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                ×
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Customer", viewingPayment.userId?.generalInformation?.name || "—"],
                ["Username", viewingPayment.userId?.generalInformation?.username || "—"],
                ["User ID", viewingPayment.userId?.generalInformation?.UserId || "—"],
                ["Receipt Number", viewingPayment.ReceiptNo || "—"],
                ["Amount", `₹${Number(viewingPayment.amountToBePaid || 0).toLocaleString("en-IN")}`],
                ["Total Amount", `₹${Number(viewingPayment.totalAmount || 0).toLocaleString("en-IN")}`],
                ["Wallet Balance", `₹${Number(viewingPayment.dueAmount || 0).toLocaleString("en-IN")}`],
                ["Payment Mode", viewingPayment.PaymentMode || "—"],
                ["Payment Date", (() => {
                  const date = new Date(viewingPayment.PaymentDate || viewingPayment.createdAt);
                  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN");
                })()],
                ["Transaction Number", viewingPayment.transactionNo || "—"],
                ["Status", viewingPayment.paymentStatus || "Pending"],
                ["Added By", (() => {
                  const addedBy = getAddedBy(viewingPayment);
                  return addedBy.role ? `${addedBy.name} (${addedBy.role})` : addedBy.name;
                })()],
              ].map(([label, value]) => (
                <div key={label} className="border-b border-gray-100 pb-2">
                  <div className="text-xs font-medium uppercase text-gray-500">{label}</div>
                  <div className="mt-1 break-words text-sm text-gray-800">{value}</div>
                </div>
              ))}
              <div className="border-b border-gray-100 pb-2 sm:col-span-2">
                <div className="text-xs font-medium uppercase text-gray-500">Comment</div>
                <div className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">
                  {viewingPayment.comment || "—"}
                </div>
              </div>
              {viewingPayment.paymentProof && (
                <div className="border-b border-gray-100 pb-2 sm:col-span-2">
                  <div className="text-xs font-medium uppercase text-gray-500">Payment Proof</div>
                  <a
                    href={viewingPayment.paymentProof}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block break-all text-sm text-blue-700 underline"
                  >
                    Open uploaded proof
                  </a>
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingPayment(null)}
                className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}