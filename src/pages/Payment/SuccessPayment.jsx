// import React, { useEffect, useState } from "react";
// import { toast } from "react-hot-toast";
// import { getCompletePayments } from "../../service/payment";
// import * as XLSX from "xlsx";

// export default function CompletePaymentList() {
//   const [payments, setPayments] = useState([]);
//   const [filteredPayments, setFilteredPayments] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [searchInput, setSearchInput] = useState(""); 
//   const [searchTerm, setSearchTerm] = useState("");  
//   const itemsPerPage = 15;

//   // Fetch complete payments
//   const fetchPayments = async () => {
//     setLoading(true);
//     try {
//       const res = await getCompletePayments();
//       const data = res.data || [];
//       setPayments(data);
//       setFilteredPayments(data);
//     } catch (err) {
//       toast.error(err.message || "Failed to fetch complete payments");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchPayments();
//   }, []);

//   // Handle search when button is clicked
//   const handleSearch = () => {
//     const term = searchInput.trim().toLowerCase();
//     setSearchTerm(term);
//     setCurrentPage(1);

//     if (!term) {
//       setFilteredPayments(payments);
//       return;
//     }

//     const filtered = payments.filter((item) => {
//       const user = item.userId?.generalInformation || {};
//       const username = (user.username || "").toLowerCase();
//       const name = (user.name || "").toLowerCase();
//       return username.includes(term) || name.includes(term);
//     });

//     setFilteredPayments(filtered);
//   };

//   // Pagination
//   const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const currentPayments = filteredPayments.slice(startIndex, startIndex + itemsPerPage);

//   const handleNext = () => {
//     if (currentPage < totalPages) setCurrentPage((p) => p + 1);
//   };
//   const handlePrev = () => {
//     if (currentPage > 1) setCurrentPage((p) => p - 1);
//   };

//   // Download Excel (filtered data)
//   const handleDownloadExcel = () => {
//     if (filteredPayments.length === 0) {
//       toast.info("No data to export");
//       return;
//     }

//     const exportData = filteredPayments.map((item, index) => {
//       const user = item.userId?.generalInformation || {};
//       return {
//         "S.No": index + 1,
//         "Username": user.username || "—",
//         "Name": user.name || "N/A",
//         "Invoice No": item.ReceiptNo || "—",
//         "Total Amount": item.totalAmount || 0,
//         "Paid Amount": item.dueAmount || 0,
//         "Payment Mode": item.paymentMode || "Online",
//         "Paid Date": new Date(item.PaymentDate).toLocaleDateString("en-IN"),
//         "Paid Time": new Date(item.PaymentDate).toLocaleTimeString("en-IN"),
//         "Recharge Date": new Date(item.PaymentDate).toLocaleDateString("en-IN"),
//       };
//     });

//     const ws = XLSX.utils.json_to_sheet(exportData);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Completed Payments");

//     ws["!cols"] = [
//       { wch: 8 }, { wch: 20 }, { wch: 25 }, { wch: 15 },
//       { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
//       { wch: 15 }, { wch: 15 },
//     ];

//     const today = new Date().toISOString().slice(0, 10);
//     XLSX.writeFile(wb, `Completed_Payments_${today}.xlsx`);

//     toast.success("Excel downloaded successfully!");
//   };

//   if (loading) return <p className="p-6 text-gray-600">Loading payments...</p>;

//   return (
//     <div className="p-6 flex flex-col min-h-screen">
//       {/* Header with Search + Download */}
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
//         <h2 className="text-lg font-semibold text-gray-800">
//           Received Payment List
//         </h2>

//         <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
//           {/* Search Box with Icon */}
//           <div className="relative w-full sm:w-64">
//             <input
//               type="text"
//               value={searchInput}
//               onChange={(e) => setSearchInput(e.target.value)}
//               onKeyPress={(e) => e.key === "Enter" && handleSearch()}
//               placeholder="Search by username or name"
//               className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-blue-500"
//             />
//             <button
//               onClick={handleSearch}
//               className="absolute right-0 top-0 h-full px-3 text-gray-500 hover:text-blue-600"
//             >
//               🔍
//             </button>
//           </div>

//           {/* Download Excel */}
//           <button
//             onClick={handleDownloadExcel}
//             className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md shadow flex items-center justify-center gap-2 transition"
//           >
//             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
//             </svg>
//             Download Excel
//           </button>
//         </div>
//       </div>

//       {/* Count Info */}
//       <div className="text-sm text-gray-500 mb-4">
//         Showing {startIndex + 1}–
//         {Math.min(startIndex + itemsPerPage, filteredPayments.length)} of{" "}
//         {filteredPayments.length} completed payments
//       </div>

//       {/* Table */}
//       <div className="flex-grow overflow-x-auto border rounded-md bg-white shadow-sm">
//         <table className="w-full text-sm text-left border-collapse">
//           <thead className="bg-blue-50 text-gray-700 border-b">
//             <tr>
//               <th className="px-3 py-2 border text-center">S.NO</th>
//               <th className="px-3 py-2 border text-center">USER / LINK ID</th>
//               <th className="px-3 py-2 border text-center">INVOICE NO</th>
//               <th className="px-3 py-2 border text-center">TOTAL</th>
//               <th className="px-3 py-2 border text-center">PAID</th>
//               <th className="px-3 py-2 border text-center">MODE</th>
//               <th className="px-3 py-2 border text-center">PAID DATE</th>
//               <th className="px-3 py-2 border text-center">RECHARGE DATE</th>
//             </tr>
//           </thead>

//           <tbody>
//             {currentPayments.length > 0 ? (
//               currentPayments.map((item, index) => {
//                 const user = item.userId?.generalInformation || {};
//                 return (
//                   <tr key={item._id} className="hover:bg-gray-50">
//                     <td className="border px-3 py-2 text-center font-medium">
//                       {startIndex + index + 1}
//                     </td>

//                     <td className="border px-3 py-2 text-center">
//                       <div className="font-semibold text-blue-700">
//                         {user.username || "—"}
//                       </div>
//                       <div className="text-gray-700 text-xs">
//                         {user.name || "N/A"}
//                       </div>
//                     </td>

//                     <td className="border px-3 py-2 text-center text-blue-600">
//                       {item.ReceiptNo || "—"}
//                     </td>

//                     <td className="border px-3 py-2 text-center">
//                       ₹{item.totalAmount || 0}
//                     </td>

//                     <td className="border px-3 py-2 text-center text-green-600 font-semibold">
//                       ₹{item.dueAmount || 0}
//                     </td>

//                     <td className="border px-3 py-2 text-center">
//                       {item.paymentMode || "Online"}
//                     </td>

//                     <td className="border px-3 py-2 text-center">
//                       {new Date(item.PaymentDate).toLocaleDateString()} <br />
//                       <span className="text-xs text-gray-500">
//                         {new Date(item.PaymentDate).toLocaleTimeString()}
//                       </span>
//                     </td>

//                     <td className="border px-3 py-2 text-center">
//                       {new Date(item.PaymentDate).toLocaleDateString()}
//                     </td>
//                   </tr>
//                 );
//               })
//             ) : (
//               <tr>
//                 <td colSpan="8" className="text-center py-8 text-gray-500">
//                   No completed payments found.
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       {filteredPayments.length > itemsPerPage && (
//         <div className="mt-6 flex justify-center items-center gap-6 pb-4">
//           <button
//             onClick={handlePrev}
//             disabled={currentPage === 1}
//             className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
//               currentPage === 1
//                 ? "bg-gray-200 text-gray-500 cursor-not-allowed"
//                 : "bg-blue-600 text-white hover:bg-blue-700"
//             }`}
//           >
//             ← Previous
//           </button>

//           <div className="text-sm font-medium text-gray-700">
//             Page {currentPage} of {totalPages}
//           </div>

//           <button
//             onClick={handleNext}
//             disabled={currentPage === totalPages}
//             className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
//               currentPage === totalPages
//                 ? "bg-gray-200 text-gray-500 cursor-not-allowed"
//                 : "bg-blue-600 text-white hover:bg-blue-700"
//             }`}
//           >
//             Next →
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import PaymentFilter from "./PaymentFilter";
import { deletePayment, getFilteredPayments } from "../../service/payment";
import PaymentListSummary from "./PaymentListSummary";
import * as XLSX from "xlsx";
import { FaEllipsisV, FaEye, FaTrashAlt } from "react-icons/fa";

const formatCurrency = (value) =>
  value == null || value === ""
    ? "—"
    : `₹${Number(value).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN");
};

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

export default function CompletePaymentList() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ count: 0, amount: 0 });
  const [searchParams, setSearchParams] = useState(new URLSearchParams());
  const [openMenuId, setOpenMenuId] = useState(null);
  const [viewingPayment, setViewingPayment] = useState(null);
  const [deletingPaymentId, setDeletingPaymentId] = useState(null);

  const itemsPerPage = 20;

  const fetchPayments = useCallback(async (params) => {
    setLoading(true);
    try {
      // CRITICAL: Always force paymentStatus=Completed — no override allowed
      const finalParams = new URLSearchParams(params);
      finalParams.set("paymentStatus", "Completed");

      const res = await getFilteredPayments(finalParams.toString());
      const data = res.data || [];
      const count = res.total || data.length;

      setPayments(data);
      setTotal(count);
      setSummary(res.summary || { count, amount: 0 });
      setCurrentPage(1);
    } catch (err) {
      toast.error(err.message || "Failed to fetch completed payments");
      setPayments([]);
      setTotal(0);
      setSummary({ count: 0, amount: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  // Set default to Completed on first load
  useEffect(() => {
    if (searchParams.toString() === "") {
      const defaultParams = new URLSearchParams();
      defaultParams.set("paymentStatus", "Completed");
      setSearchParams(defaultParams);
    }
  }, []);

  // Re-fetch whenever filter changes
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

  const handleDeletePayment = async (payment) => {
    const receiptNumber =
      payment.ReceiptNo || payment.invoiceNumber || payment.orderId || payment._id;
    if (!window.confirm(`Delete received payment ${receiptNumber}? This cannot be undone.`)) {
      return;
    }

    setDeletingPaymentId(payment._id);
    setOpenMenuId(null);
    try {
      await deletePayment(payment._id, payment.recordType);
      toast.success("Payment deleted successfully");
      await fetchPayments(searchParams);
    } catch (error) {
      toast.error(error.message || "Failed to delete payment");
    } finally {
      setDeletingPaymentId(null);
    }
  };

  // Excel Download - Only Completed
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
        "Invoice No": item.invoiceId?.invoiceNumber || item.invoiceNumber || item.ReceiptNo || "—",
        "Total Amount": item.totalAmount || item.amountToBePaid || item.amount || 0,
        "Paid Amount": item.amountToBePaid || item.amount || 0,
        "Payment Mode": item.PaymentMode || "Online",
        "Added By": addedBy.role ? `${addedBy.name} (${addedBy.role})` : addedBy.name,
        "Paid Date": new Date(item.PaymentDate || item.createdAt).toLocaleDateString("en-IN"),
        "Paid Time": new Date(item.PaymentDate || item.createdAt).toLocaleTimeString("en-IN"),
        "Order ID": item.orderId || item.transactionNo || "—",
        "Payment Status": item.paymentStatus || "Completed",
        // "Recharge Date": new Date(item.createdAt || item.PaymentDate).toLocaleDateString("en-IN"),
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Completed Payments");

    ws["!cols"] = [
      { wch: 8 }, { wch: 20 }, { wch: 25 }, { wch: 15 },
      { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 },
      { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 25 },
    ];

    const today = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `Completed_Payments_${today}.xlsx`);

    toast.success("Excel downloaded successfully!");
  };

  if (loading && payments.length === 0) {
    return <p className="p-6 text-gray-600">Loading completed payments...</p>;
  }

  return (
    <div className="p-6 flex flex-col min-h-screen">
      {/* Advanced Filter Panel - Works only on Completed payments */}
      <PaymentFilter setSearchParams={setSearchParams} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Received Payment List
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <PaymentListSummary
            countLabel="Received"
            count={summary.count}
            amountLabel="Total received"
            amount={summary.amount}
            color="green"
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
        {Math.min(startIndex + itemsPerPage, payments.length)} of {total} completed payments
      </div>

      {/* Table - Blue Theme */}
      <div className="flex-grow overflow-x-auto border rounded-md bg-white shadow-sm">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-blue-50 text-gray-700 border-b">
            <tr>
              <th className="px-3 py-2 border text-center">S.NO</th>
              <th className="px-3 py-2 border text-center">USER / LINK ID</th>
              <th className="px-3 py-2 border text-center">INVOICE NO</th>
              <th className="px-3 py-2 border text-center">TOTAL</th>
              <th className="px-3 py-2 border text-center">PAID</th>
              <th className="px-3 py-2 border text-center">MODE</th>
              <th className="px-3 py-2 border text-center">ADDED BY</th>
              <th className="px-3 py-2 border text-center">PAID DATE</th>
              <th className="px-3 py-2 border text-center">ORDER ID</th>
              <th className="px-3 py-2 border text-center">PAYMENT STATUS</th>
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
                      {user.UserId && (
                        <div className="text-gray-500 text-xs">{user.UserId}</div>
                      )}
                    </td>

                    <td className="border px-3 py-2 text-center text-blue-600">
                      {item.invoiceId?.invoiceNumber ||
                        item.invoiceNumber ||
                        item.ReceiptNo ||
                        "—"}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      ₹{item.totalAmount || item.amountToBePaid || item.amount || 0}
                    </td>

                    <td className="border px-3 py-2 text-center text-green-600 font-semibold">
                      ₹{item.amountToBePaid || item.amount || 0}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      {item.PaymentMode || "Online"}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      <div>{addedBy.name}</div>
                      {addedBy.role && (
                        <div className="text-xs text-gray-500">{addedBy.role}</div>
                      )}
                    </td>

                    <td className="border px-3 py-2 text-center">
                      {new Date(item.PaymentDate || item.createdAt).toLocaleDateString("en-IN")}{" "}
                      <br />
                      <span className="text-xs text-gray-500">
                        {new Date(item.PaymentDate || item.createdAt).toLocaleTimeString("en-IN")}
                      </span>
                    </td>

                    <td className="border px-3 py-2 text-center">
                      {item.orderId || item.transactionNo || "—"}
                    </td>

                    <td className="border px-3 py-2 text-center text-green-700">
                      {item.paymentStatus || "Completed"}
                    </td>
                    <td className="relative border px-3 py-2 text-center">
                      <button
                        type="button"
                        aria-label={`Actions for ${item.ReceiptNo || item.invoiceNumber || item._id}`}
                        onClick={() =>
                          setOpenMenuId(openMenuId === item._id ? null : item._id)
                        }
                        className="rounded p-2 text-gray-700 hover:bg-gray-100"
                      >
                        <FaEllipsisV />
                      </button>
                      {openMenuId === item._id && (
                        <div className="absolute right-2 top-10 z-20 w-40 rounded border bg-white py-1 text-left shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              setViewingPayment(item);
                              setOpenMenuId(null);
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-blue-700 hover:bg-blue-50"
                          >
                            <FaEye /> Details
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
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="11" className="text-center py-8 text-gray-500">
                  No completed payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination - Blue Buttons */}
      {total > itemsPerPage && (
        <div className="mt-6 flex justify-center items-center gap-6 pb-4">
          <button
            onClick={handlePrev}
            disabled={currentPage === 1}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
              currentPage === 1
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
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
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            Next →
          </button>
        </div>
      )}
      {viewingPayment && (() => {
        const user = viewingPayment.userId?.generalInformation || {};
        const invoice = viewingPayment.invoiceId || {};
        const packageDetails = viewingPayment.packageId || invoice.package || {};
        const addedBy = getAddedBy(viewingPayment);
        const packageName =
          viewingPayment.packageName || packageDetails.name || invoice.packageName || "—";
        const validity = packageDetails.validity;
        const packageTypes = [
          packageDetails.isOtt || invoice.packageType?.isOtt ? "OTT" : "",
          packageDetails.isIptv || invoice.packageType?.isIptv ? "IPTV" : "",
          invoice.packageType?.internet ? "Internet" : "",
        ].filter(Boolean);
        const paymentRows = [
          ["Username / User ID", [user.username, user.UserId].filter(Boolean).join(" / ") || "—"],
          ["Paid by", viewingPayment.payBy || (viewingPayment.recordType === "PlanPayment" ? "Customer" : addedBy.role || "—")],
          ["Processed / Added by", addedBy.role ? `${addedBy.name} (${addedBy.role})` : addedBy.name],
          ["Receipt number", viewingPayment.ReceiptNo || viewingPayment.invoiceNumber || invoice.invoiceNumber || "—"],
          ["Package", packageName],
          // ["Package type", packageTypes.join(", ") || packageDetails.typeOfPlan || "—"],
          // ["Package validity", validity?.number ? `${validity.number} ${validity.unit || ""}`.trim() : "—"],
          // ["Package price", formatCurrency(packageDetails.offerPrice ?? packageDetails.basePrice ?? invoice.amount)],
          // ["Payment amount", formatCurrency(viewingPayment.amountToBePaid ?? viewingPayment.amount)],
          // ["Invoice amount", formatCurrency(invoice.amount ?? viewingPayment.totalAmount)],
          ["Amount paid", formatCurrency(invoice.paidAmount ?? viewingPayment.amountToBePaid ?? viewingPayment.amount)],
          ["Payment mode", viewingPayment.PaymentMode || viewingPayment.paymentMethod || "—"],
          ["Payment date", formatDate(viewingPayment.PaymentDate || viewingPayment.processedAt || viewingPayment.createdAt)],
          ["Transaction / order ID", viewingPayment.transactionNo || viewingPayment.gatewayTrackingId || viewingPayment.orderId || "—"],
          ["Payment status", viewingPayment.paymentStatus || viewingPayment.status || "Completed"],
          // ["Invoice status", invoice.paymentStatus || "—"],
        ];

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="received-payment-details-title"
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h3 id="received-payment-details-title" className="text-lg font-semibold text-gray-800">
                    Payment Receipt Details
                  </h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {viewingPayment.ReceiptNo || viewingPayment.invoiceNumber || invoice.invoiceNumber || "Received payment"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close payment details"
                  onClick={() => setViewingPayment(null)}
                  className="rounded px-2 py-1 text-xl leading-none text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  ×
                </button>
              </div>
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {paymentRows.map(([label, value]) => (
                  <div key={label} className="border-b border-gray-100 pb-2">
                    <div className="text-xs font-medium uppercase text-gray-500">{label}</div>
                    <div className="mt-1 break-words text-sm text-gray-800">{value}</div>
                  </div>
                ))}
                {(viewingPayment.comment || invoice.comment) && (
                  <div className="border-b border-gray-100 pb-2 sm:col-span-2">
                    <div className="text-xs font-medium uppercase text-gray-500">Comment</div>
                    <div className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-800">
                      {viewingPayment.comment || invoice.comment}
                    </div>
                  </div>
                )}
                {viewingPayment.paymentProof && (
                  <div className="border-b border-gray-100 pb-2 sm:col-span-2">
                    <div className="text-xs font-medium uppercase text-gray-500">Payment proof</div>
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
        );
      })()}
    </div>
  );
}