import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaEllipsisV, FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { getUserFullDetails } from "../../service/user"; 
import { updatePendingPayment } from "../../service/payment";
import ProtectedAction from "../../components/ProtectedAction"; 

const BASE_URL = import.meta.env.VITE_BASE_URL;
const getToken = () => localStorage.getItem("token");

// Update pending receipts through the pending endpoint and completed receipts through the payment endpoint.
const updateAnyPayment = async (payment, editForm) => {
  if (payment.paymentStatus === "Pending") {
    return updatePendingPayment(payment._id, {
      amountToBePaid: Number(editForm.amountToBePaid),
      paymentMode: editForm.paymentMode,
      paymentDate: editForm.paymentDate,
      transactionNo: editForm.transactionNo,
      comment: editForm.comment,
      transactionType: editForm.transactionType,
      fullPaid: editForm.fullPaid,
    });
  }
  // Correcting a completed amount also adjusts the user's wallet on the backend.
  const res = await fetch(`${BASE_URL}/payment/${payment._id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({
      amountToBePaid: Number(editForm.amountToBePaid),
      PaymentMode: editForm.paymentMode,
      PaymentDate: editForm.paymentDate ? new Date(editForm.paymentDate).toISOString() : undefined,
      transactionNo: editForm.transactionNo,
      comment: editForm.comment,
      transactionType: editForm.transactionType,
    }),
  });
  const data = await res.json();
  if (!res.ok || data.status === false) throw new Error(data.message || "Failed to update payment");
  return data;
};

const UserPayments = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) return;
      try {
        const res = await getUserFullDetails(id);
        if (res.status) {
          setData(res);
        }
      } catch (err) {
        console.error("Error fetching payment data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const handleViewReceipt = (paymentId) => {
    navigate(`/payment/receipt/${id}/${paymentId}`);
    setOpenMenuId(null);
  };

  // ── Edit: open popup prefilled for ANY payment status ──
  const handleEditPayment = (payment) => {
    const date = new Date(payment.PaymentDate || payment.createdAt);
    const dateValue = Number.isNaN(date.getTime())
      ? ""
      : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
          date.getDate()
        ).padStart(2, "0")}`;
    setEditingPayment(payment);
    setEditForm({
      amountToBePaid: String(payment.amountToBePaid ?? ""),
      walletBalance: Number(data?.userDetails?.walletBalance || 0),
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
      await updateAnyPayment(editingPayment, editForm);
      const updatedData = await getUserFullDetails(id);
      if (updatedData.status) setData(updatedData);
      setEditingPayment(null);
      setEditForm(null);
      toast.success("Payment updated successfully");
    } catch (error) {
      toast.error(error.message || "Failed to update payment");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeletePayment = (paymentId) => {
    if (window.confirm("Are you sure you want to delete this payment?")) {
      toast.success(`Payment ${paymentId} deleted (mock)`);
      // Optionally remove from state after real delete
      setOpenMenuId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-600 text-xl bg-gray-50 min-h-screen">
        Loading payments...
      </div>
    );
  }

  const payments = data?.payments || [];
  const projectedWalletBalance = editForm
    ? Number(editForm.walletBalance || 0) +
      Number(editForm.amountToBePaid || 0) *
        (editForm.transactionType === "Debit" ? -1 : 1) -
      Number(editForm.walletAdjustmentEffect || 0)
    : 0;

  return (
    <div className="p-3 bg-gray-50 min-h-screen">
      {/* Header with Create Payment Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-800">User Payments</h2>
        <button
          onClick={() => navigate("/add/payment", { state: { userId: id } })}
          className="px-2 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm font-medium"
        >
          Add Payment
        </button>
      </div>

      {/* Payments Table */}
      {payments.length > 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-100 text-gray-700 border-b border-gray-300">
                <tr>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300">Receipt No</th>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300">Payment Date</th>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300">Mode</th>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300 text-center">Total</th>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300 text-center">Paid</th>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300 text-center">Due</th>
                  <th className="px-4 py-3 font-semibold border-r border-gray-300">Status</th>
                  {/* <th className="px-4 py-3 font-semibold border-r border-gray-300">Txn/Cheque No</th> */}
                  <th className="px-4 py-3 font-semibold border-r border-gray-300">Comment</th>
                  <th className="px-4 py-3 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((pay, index) => (
                  <tr
                    key={pay._id}
                    className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      }`}
                  >
                    <td className="px-4 py-4 font-semibold text-gray-800 border-r border-gray-200">
                      {pay.ReceiptNo || "—"}
                    </td>

                    <td className="px-4 py-4 border-r border-gray-200">
                      {formatDateTime(pay.PaymentDate || pay.createdAt)}
                    </td>

                    <td className="px-4 py-4 border-r border-gray-200">
                      <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-bold">
                        {pay.PaymentMode || "N/A"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-center border-r border-gray-200">
                      ₹{pay.totalAmount?.toLocaleString() || "0"}
                    </td>

                    <td className="px-4 py-4 text-center border-r border-gray-200 font-semibold text-gray-800">
                      ₹{pay.amountToBePaid?.toLocaleString() || "0"}
                    </td>

                    <td className="px-4 py-4 text-center border-r border-gray-200">
                      ₹{pay.dueAmount?.toLocaleString() || "0"}
                    </td>

                    <td className="px-4 py-4 border-r border-gray-200">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${pay.paymentStatus === "Completed"
                            ? "bg-green-100 text-green-800"
                            : pay.paymentStatus === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                      >
                        {pay.paymentStatus || "Unknown"}
                      </span>
                    </td>
{/* 
                    <td className="px-4 py-4 border-r border-gray-200">
                      {pay.transactionNo || "—"}
                    </td> */}

                    <td className="px-4 py-4 border-r border-gray-200 text-gray-600">
                      {pay.comment || "—"}
                    </td>

                    {/* Actions Column */}
                    <td className="px-4 py-4 text-center relative border-r border-gray-200">
                      <button
                        onClick={() =>
                          setOpenMenuId(openMenuId === pay._id ? null : pay._id)
                        }
                        className="p-2 rounded-full hover:bg-gray-200"
                      >
                        <FaEllipsisV />
                      </button>

                      {openMenuId === pay._id && (
                        <div
                          ref={menuRef}
                          className="absolute right-0 top-10 z-50 bg-white border rounded shadow-lg w-48 py-1"
                        >
                          <ProtectedAction module="payment" action="ViewReceipt">
                            {pay.paymentStatus === "Completed" && (
                              <button
                                onClick={() => handleViewReceipt(pay._id)}
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              >
                                <FaEye className="mr-2 text-blue-600" /> View Receipt
                              </button>
                            )}
                          </ProtectedAction>

                          <ProtectedAction module="payment" action="EditReceipt">
                            <button
                              onClick={() => handleEditPayment(pay)}
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <FaEdit className="mr-2 text-blue-600" /> Edit
                            </button>
                          </ProtectedAction>

                          <ProtectedAction module="payment" action="DeleteReceipt">
                            <button
                              onClick={() => handleDeletePayment(pay._id)}
                              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                            >
                              <FaTrashAlt className="mr-2" /> Delete
                            </button>
                          </ProtectedAction>

                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-10 text-center text-gray-500">
          No payment records found for this user.
        </div>
      )}

      {/* ── Edit Payment Modal ── */}
      {editingPayment && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleEditSubmit}
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
          >
            <h3 className="mb-1 text-lg font-semibold text-gray-800">
              Edit Payment
            </h3>
            <p className="mb-5 text-sm text-gray-500">
              Receipt: <strong>{editingPayment.ReceiptNo}</strong> &nbsp;|&nbsp;
              Status:{" "}
              <span
                className={`font-semibold ${
                  editingPayment.paymentStatus === "Completed"
                    ? "text-green-600"
                    : "text-yellow-600"
                }`}
              >
                {editingPayment.paymentStatus}
              </span>
            </p>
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
                  onChange={(event) =>
                    setEditForm({ ...editForm, transactionType: event.target.value })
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
                  onChange={(event) =>
                    setEditForm({ ...editForm, amountToBePaid: event.target.value })
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Payment mode
                <input
                  type="text"
                  required
                  value={editForm.paymentMode}
                  onChange={(event) =>
                    setEditForm({ ...editForm, paymentMode: event.target.value })
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Payment date
                <input
                  type="date"
                  required
                  value={editForm.paymentDate}
                  onChange={(event) =>
                    setEditForm({ ...editForm, paymentDate: event.target.value })
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Transaction / cheque number
                <input
                  type="text"
                  value={editForm.transactionNo}
                  onChange={(event) =>
                    setEditForm({ ...editForm, transactionNo: event.target.value })
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
                />
              </label>
            </div>
            <label className="mt-4 block text-sm font-medium text-gray-700">
              Comment
              <textarea
                rows={3}
                value={editForm.comment}
                onChange={(event) =>
                  setEditForm({ ...editForm, comment: event.target.value })
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>
            {editingPayment.paymentStatus === "Pending" && (
              <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={editForm.fullPaid}
                  onChange={(event) =>
                    setEditForm({ ...editForm, fullPaid: event.target.checked })
                  }
                />
                Full amount to be paid
              </label>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => {
                  setEditingPayment(null);
                  setEditForm(null);
                }}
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
    </div>
  );
};

export default UserPayments;
