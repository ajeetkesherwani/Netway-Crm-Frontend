// import React, { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import ProtectedAction from "../../components/ProtectedAction";

// import {
//   getAvailablePackagesForUser,
//   getAssignedPackageList,
//   assignPackageToUser,
//   updateUserPackageStatus,
//   deleteAssignedPackage,
// } from "../../service/userPackage";
// import { convertUTCToLocalDateString } from "../../utils/convertUTCtoLocalDate";
// import DatePicker from "react-datepicker";
// import SelectorWithSearchAndPagination from "../../components/SelectorWithSearchAndPagination";

// const UserPackageDetails = () => {
//   const { id: userId } = useParams();

//   const [loading, setLoading] = useState(true);
//   // const [packageList, setPackageList] = useState([]);
//   const [assignedPackages, setAssignedPackages] = useState([]);

//   const [addRow, setAddRow] = useState(false);

//   const [newPackage, setNewPackage] = useState({
//     packageId: "",
//     packageName: "",
//     billType: "",
//     basePrice: "",
//     customPrice: "",
//     startDate: "",
//     endDate: "",
//     hasOtt: false,
//     hasIptv: false,
//   });

//   useEffect(() => {
//     loadPackages({});
//     loadAssigned();
//   }, []);

//   const loadPackages = async ({ search = "", page = 1, limit = 7 }) => {
//     try {
//       const res = await getAvailablePackagesForUser(userId, {
//         search,
//         page,
//         limit,
//       });
//       console.log("Available Packages:", res);
//       // setPackageList(res.data || []);
//       return res.data || [];
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   const loadAssigned = async () => {
//     try {
//       const res = await getAssignedPackageList(userId);
//       setAssignedPackages(res.data || []);
//     } catch (err) {
//       console.log("Error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleOnSelectPackage = (pkg) => {
//     if (!pkg) {
//       setNewPackage({});
//       return;
//     }

//     setNewPackage({
//       ...newPackage,
//       packageId: pkg._id,
//       packageName: pkg.name,
//       name: pkg.name,
//       _id: pkg._id,
//       billType: pkg.billType,
//       basePrice: pkg.basePrice,
//       customPrice: pkg.basePrice,
//       startDate: pkg.fromDate ? new Date(pkg.fromDate).toISOString() : "",
//       endDate: pkg.toDate ? new Date(pkg.toDate).toISOString() : "",
//       hasOtt: pkg.isOtt || false,
//       hasIptv: pkg.isIptv || false,
//     });
//   };

//   const saveNewPackage = async () => {
//     if (!newPackage.packageId) {
//       alert("Select package first");
//       return;
//     }

//     try {
//       await assignPackageToUser(userId, {
//         packageId: newPackage.packageId,
//         packageName: newPackage.packageName,
//         billType: newPackage.billType,
//         basePrice: Number(newPackage.basePrice),
//         customPrice: Number(newPackage.customPrice), // ❗ updated price always saved
//         validity: {
//           number: Number(newPackage.validity?.number) || 30,
//           unit: newPackage.validity?.unit
//             ? newPackage.validity.unit.charAt(0).toUpperCase() +
//               newPackage.validity.unit.slice(1).toLowerCase()
//             : "Day",
//         },
//         startDate: newPackage.startDate,
//         endDate: newPackage.endDate,
//         hasOtt: newPackage.hasOtt,
//         hasIptv: newPackage.hasIptv,
//       });

//       alert("Package Assigned!");
//       setAddRow(false);

//       setNewPackage({
//         packageId: "",
//         packageName: "",
//         billType: "",
//         basePrice: "",
//         customPrice: "",
//       });

//       loadAssigned();
//       loadPackages();
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   const handleDeletePackage = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this package?"))
//       return;

//     try {
//       await deleteAssignedPackage(id);
//       alert("Package deleted successfully!");
//       loadAssigned(); // Table refresh
//       loadPackages(); // Dropdown refresh
//     } catch (err) {
//       console.log(err);
//       alert("Failed to delete package");
//     }
//   };

//   const changeStatus = async (id, status) => {
//     try {
//       await updateUserPackageStatus(id, status); // string pass karo directly
//       loadAssigned();
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   if (loading)
//     return (
//       <div className="p-10 text-center text-xl bg-gray-100 min-h-screen">
//         Loading...
//       </div>
//     );

//   return (
//     <div className="p-6 bg-gray-100 min-h-screen font-sans">
//       <h2 className="text-2xl font-bold mb-6">User Package Details</h2>

//       {/* TABLE */}
//       <div className="bg-white shadow border border-gray-300 rounded-lg">
//         <table className="w-full border-collapse text-[15px]">
//           <thead>
//             <tr className="bg-gray-200 border-b border-gray-300 text-gray-900">
//               <th className="py-3 px-3 text-left">Package Name</th>
//               <th className="py-3 px-3 text-left">Bill Type</th>
//               <th className="py-3 px-3 text-left">Price</th>
//               <th className="py-3 px-3 text-left">Start</th>
//               <th className="py-3 px-3 text-left">End</th>
//               <ProtectedAction
//                 module="customer"
//                 action="updateAssignPackageStatus"
//               >
//                 <th className="py-3 px-3 text-left">Status</th>
//               </ProtectedAction>
//               <ProtectedAction module="customer" action="deleteAssignPackage">
//                 <th className="py-3 px-3 text-left">Action</th>
//               </ProtectedAction>
//               <th className="py-3 px-3 text-left">Ott / Iptv</th>
//             </tr>
//           </thead>

//           <tbody>
//             {assignedPackages.map((p, index) => (
//               <tr
//                 key={p._id}
//                 className={`border-b border-gray-200 ${
//                   index % 2 === 0 ? "bg-gray-50" : "bg-white"
//                 }`}
//               >
//                 <td className="py-3 px-3 font-semibold">{p.packageName}</td>
//                 <td className="py-3 px-3">{p.billType}</td>

//                 {/* <td className="py-3 px-3">{p.customPrice || p.basePrice}</td> */}
//                 <td className="py-3 px-3">{p.customPrice ?? p.basePrice}</td>
//                 <td className="py-3 px-3">
//                   {convertUTCToLocalDateString(p.startDate) ?? "N/A"}
//                 </td>
//                 <td className="py-3 px-3">
//                   {convertUTCToLocalDateString(p.endDate) ?? "N/A"}
//                 </td>

//                 <ProtectedAction
//                   module="customer"
//                   action="updateAssignPackageStatus"
//                 >
//                   <td className="py-3 px-3">
//                     {/* Tailwind Toggle Switch */}
//                     <label className="relative inline-block w-12 h-6">
//                       <input
//                         type="checkbox"
//                         className="opacity-0 w-0 h-0 peer"
//                         checked={p.status === "active"}
//                         onChange={(e) =>
//                           changeStatus(
//                             p._id,
//                             e.target.checked ? "active" : "inactive"
//                           )
//                         }
//                       />
//                       <span className="absolute cursor-pointer inset-0 bg-gray-400 peer-checked:bg-green-500 transition rounded-full"></span>
//                       <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition peer-checked:translate-x-6"></span>
//                     </label>
//                   </td>
//                 </ProtectedAction>
//                 <ProtectedAction module="customer" action="deleteAssignPackage">
//                   <td className="py-3 px-3">
//                     <button
//                       onClick={() => handleDeletePackage(p._id)}
//                       className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600"
//                     >
//                       Delete
//                     </button>
//                   </td>
//                 </ProtectedAction>
//                 <td className="py-3 px-3">
//                   <div className="flex flex-col gap-y-1">
//                     <input
//                       type="checkbox"
//                       readOnly
//                       className="pointer-events-none"
//                       checked={p.hasOtt}
//                     />
//                     <input
//                       type="checkbox"
//                       readOnly
//                       className="pointer-events-none"
//                       checked={p.hasIptv}
//                     />
//                   </div>
//                 </td>
//               </tr>
//             ))}

//             {/* ADD NEW ROW */}
//             <ProtectedAction module="customer" action="assignPackage">
//               {addRow && (
//                 <tr className="bg-blue-50 border-b border-gray-300">
//                   <td className="py-3 px-3 relative">
//                     {/* <select
//                       className="border border-gray-300 rounded px-2 py-1 w-full"
//                       value={newPackage.packageId}
//                       onChange={(e) => handleSelectPackage(e.target.value)}
//                     >
//                       <option value="">Select Package</option>
//                       {packageList.map((pkg) => (
//                         <option key={pkg._id} value={pkg._id}>
//                           {pkg.name}
//                         </option>
//                       ))}
//                     </select> */}
//                     <SelectorWithSearchAndPagination
//                       valKey="name"
//                       placeholder="Select Package"
//                       selected={newPackage}
//                       onSelect={handleOnSelectPackage}
//                       getDetails={loadPackages}
//                       className="text-sm min-w-52 py-1"
//                       cancelClassName="p-[1px]"
//                     />
//                   </td>

//                   <td className="py-3 px-3">
//                     <input
//                       className="border border-gray-300 rounded px-2 py-1 w-full bg-gray-100"
//                       value={newPackage.billType}
//                       readOnly
//                     />
//                   </td>

//                   <td className="py-3 px-3">
//                     <input
//                       type="number"
//                       className="border border-gray-300 rounded px-2 py-1 w-full"
//                       value={newPackage.customPrice}
//                       onChange={(e) =>
//                         setNewPackage({
//                           ...newPackage,
//                           customPrice: e.target.value,
//                         })
//                       }
//                     />
//                   </td>

//                   <td className="py-3 px-3">
//                     <DatePicker
//                       selected={newPackage.startDate}
//                       defaultDate={newPackage.startDate}
//                       placeholderText="End Date"
//                       dateFormat="yyyy-MM-dd"
//                       className="border border-gray-300 rounded p-1 w-full"
//                       readOnly
//                     />
//                   </td>
//                   <td className="py-3 px-3">
//                     <DatePicker
//                       selected={
//                         newPackage.endDate ? new Date(newPackage.endDate) : null
//                       }
//                       onChange={(date) =>
//                         setNewPackage({
//                           ...newPackage,
//                           endDate: date ? new Date(date).toISOString() : "",
//                         })
//                       }
//                       showMonthDropdown
//                       showYearDropdown
//                       dropdownMode="select"
//                       scrollableYearDropdown
//                       popperPlacement="bottom-start"
//                       dateFormat="dd/MM/yyyy"
//                       placeholderText="dd/mm/yyyy"
//                       className="mt-1 p-1 pr-6 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition cursor-pointer text-base w-full"
//                       isClearable
//                     />
//                   </td>

//                   <td className="py-3 px-3 text-center">—</td>

//                   <td className="py-3 px-3">
//                     <button
//                       onClick={saveNewPackage}
//                       className="bg-green-600 text-white px-4 py-1 rounded-md hover:bg-green-700"
//                     >
//                       Save
//                     </button>
//                   </td>
//                 </tr>
//               )}
//             </ProtectedAction>
//           </tbody>
//         </table>
//       </div>

//       {/* ADD ROW BUTTON */}
//       <button
//         onClick={() => setAddRow(true)}
//         className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700"
//       >
//         + Add Row
//       </button>
//     </div>
//   );
// };

// export default UserPackageDetails;

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ProtectedAction from "../../components/ProtectedAction";

import {
  getAvailablePackagesForUser,
  getAssignedPackageList,
  assignPackageToUser,
  updateUserPackageStatus,
  deleteAssignedPackage,
  updateAssignedPackage, // New import for update API
} from "../../service/userPackage";
import { convertUTCToLocalDateString } from "../../utils/convertUTCtoLocalDate";
import DatePicker from "react-datepicker";
import SelectorWithSearchAndPagination from "../../components/SelectorWithSearchAndPagination";
import { toast } from "react-toastify";
import { getUserFullDetails } from "../../service/user";

const addMonthsToDate = (date, months) => {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDayOfMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(day, lastDayOfMonth));
  return result;
};

const UserPackageDetails = ({ ipactId: ipactIdProp = undefined }) => {
  const { id: userId } = useParams();
  const [resolvedIpacctId, setResolvedIpacctId] = useState(
    ipactIdProp ? String(ipactIdProp).trim() : ""
  );

  const [loading, setLoading] = useState(true);
  const [assignedPackages, setAssignedPackages] = useState([]);

  const [addRow, setAddRow] = useState(false);

  const [newPackage, setNewPackage] = useState({
    packageId: "",
    packageName: "",
    billType: "",
    basePrice: "",
    customPrice: "",
    startDate: "",
    endDate: "",
    hasOtt: false,
    hasIptv: false,
  });

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Resolve IPACCT ID — from prop first, then fetch from API if missing
  useEffect(() => {
    if (ipactIdProp) {
      setResolvedIpacctId(String(ipactIdProp).trim());
      return;
    }
    if (!userId) return;
    // Fetch user full details to get ipactId / ipacctId
    getUserFullDetails(userId)
      .then((res) => {
        if (res?.userDetails) {
          const u = res.userDetails;
          const g = u.generalInformation || {};
          const id =
            u.ipactId ??
            g.ipactId ??
            u.ipacctId ??
            g.ipacctId ??
            "";
          setResolvedIpacctId(String(id).trim());
        }
      })
      .catch((err) => console.error("Failed to fetch user ipacctId:", err));
  }, [userId, ipactIdProp]);

  const handleSyncExpiry = async () => {
    const syncIpacctId = resolvedIpacctId;

    if (!syncIpacctId) {
      toast.error("IPACCT ID is not available for this user.");
      return;
    }

    if (!assignedPackages || assignedPackages.length === 0) {
      toast.error("No packages assigned to user.");
      return;
    }

    let latestDate = null;
    assignedPackages.forEach((p) => {
      if (p.endDate) {
        const d = new Date(p.endDate);
        if (!latestDate || d > latestDate) {
          latestDate = d;
        }
      }
    });

    if (!latestDate) {
      toast.error("Could not determine expiry date from packages.");
      return;
    }

    const newExpiryDate = latestDate.toISOString().split("T")[0];

    const payload = {
      ipacctId: syncIpacctId,
      expiryDate: newExpiryDate,
    };

    // Log the payload so you can see it in the Network tab / console
    console.log("[Sync Expiry] Sending payload:", JSON.stringify(payload, null, 2));

    try {
      const BASE_URL = import.meta.env.VITE_BASE_URL;
      const res = await fetch(`${BASE_URL}/ipacct/sync-user-expiry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      console.log("[Sync Expiry] Response:", data);
      if (res.ok) {
        toast.success("Expiry date synced to IPACCT successfully!");
      } else {
        toast.error(data.message || data.error || "Failed to sync to IPACCT");
      }
    } catch (error) {
      console.error("[Sync Expiry] Error:", error);
      toast.error("Failed to sync to IPACCT");
    }
  };

  useEffect(() => {
    loadPackages({});
    loadAssigned();
  }, []);

  const loadPackages = async ({ search = "", page = 1, limit = 7 }) => {
    try {
      const res = await getAvailablePackagesForUser(userId, {
        search,
        page,
        limit,
      });
      console.log("Available Packages:", res);
      return res.data || [];
    } catch (err) {
      console.log(err);
    }
  };

  const loadAssigned = async () => {
    try {
      const res = await getAssignedPackageList(userId);
      setAssignedPackages(res.data || []);
    } catch (err) {
      console.log("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOnSelectPackage = (pkg) => {
    if (!pkg) {
      setNewPackage({});
      return;
    }

    const startDate = new Date();
    const duration = Number(pkg.duration);
    const endDate = Number.isInteger(duration) && duration > 0
      ? addMonthsToDate(startDate, duration)
      : pkg.toDate
        ? new Date(pkg.toDate)
        : "";

    setNewPackage({
      ...newPackage,
      packageId: pkg._id,
      packageName: pkg.name,
      name: pkg.name,
      _id: pkg._id,
      billType: pkg.billType,
      basePrice: pkg.basePrice,
      customPrice: pkg.basePrice,
      startDate: Number.isInteger(duration) && duration > 0
        ? startDate
        : pkg.fromDate
          ? new Date(pkg.fromDate).toISOString()
          : "",
      endDate,
      hasOtt: pkg.isOtt || false,
      hasIptv: pkg.isIptv || false,
    });
  };

  const saveNewPackage = async () => {
    if (!newPackage.packageId) {
      alert("Select package first");
      return;
    }

    try {
      await assignPackageToUser(userId, {
        packageId: newPackage.packageId,
        packageName: newPackage.packageName,
        billType: newPackage.billType,
        basePrice: Number(newPackage.basePrice),
        customPrice: Number(newPackage.customPrice),
        validity: {
          number: Number(newPackage.validity?.number) || 30,
          unit: newPackage.validity?.unit
            ? newPackage.validity.unit.charAt(0).toUpperCase() +
              newPackage.validity.unit.slice(1).toLowerCase()
            : "Day",
        },
        startDate: newPackage.startDate,
        endDate: newPackage.endDate,
        hasOtt: newPackage.hasOtt,
        hasIptv: newPackage.hasIptv,
      });

      alert("Package Assigned!");
      setAddRow(false);

      setNewPackage({
        packageId: "",
        packageName: "",
        billType: "",
        basePrice: "",
        customPrice: "",
      });

      loadAssigned();
      loadPackages();
    } catch (err) {
      console.log(err);
    }
  };

  const handleDeletePackage = async (id) => {
    if (!window.confirm("Are you sure you want to delete this package?"))
      return;

    try {
      await deleteAssignedPackage(id);
      alert("Package deleted successfully!");
      loadAssigned();
      loadPackages();
    } catch (err) {
      console.log(err);
      alert("Failed to delete package");
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await updateUserPackageStatus(id, status);
      loadAssigned();
    } catch (err) {
      console.log(err);
    }
  };

  if (loading)
    return (
      <div className="p-10 text-center text-xl bg-gray-100 min-h-screen">
        Loading...
      </div>
    );

  return (
    <div className="p-6 bg-gray-100 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">User Package Details</h2>
        <button
          onClick={handleSyncExpiry}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 font-medium text-sm"
        >
          Sync Expiry with IPACCT
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white shadow border border-gray-300 rounded-lg">
        <table className="w-full border-collapse text-[15px]">
          <thead>
            <tr className="bg-gray-200 border-b border-gray-300 text-gray-900">
              <th className="py-3 px-3 text-left">Package Name</th>
              <th className="py-3 px-3 text-left">Bill Type</th>
              <th className="py-3 px-3 text-left">Price</th>
              <th className="py-3 px-3 text-left">Start</th>
              <th className="py-3 px-3 text-left">End</th>
              <ProtectedAction
                module="customer"
                action="UpdateAssignPackageStatus"
              >
                <th className="py-3 px-3 text-left">Status</th>
              </ProtectedAction>
              <ProtectedAction module="customer" action="DeleteAssignPackage">
                <th className="py-3 px-3 text-left">Action</th>
              </ProtectedAction>
              <th className="py-3 px-3 text-left">Ott / Iptv</th>
            </tr>
          </thead>

          <tbody>
            {assignedPackages.map((p, index) => {
              const isEditing = editingId === p._id;

              return (
                <tr
                  key={p._id}
                  className={`border-b border-gray-200 ${
                    index % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } ${isEditing ? "bg-yellow-50" : ""}`}
                >
                  <td className="py-3 px-3 font-semibold">{p.packageName}</td>
                  <td className="py-3 px-3">{p.billType}</td>

                  {/* Price - Editable */}
                  <td className="py-3 px-3">
                    {isEditing ? (
                      <input
                        type="number"
                        value={editForm.customPrice}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            customPrice: e.target.value,
                          })
                        }
                        className="border border-gray-400 rounded px-2 py-1 w-24"
                      />
                    ) : (
                      (p.customPrice ?? p.basePrice)
                    )}
                  </td>

                  {/* Start Date - Read only */}
                  <td className="py-3 px-3">
                    {convertUTCToLocalDateString(p.startDate) ?? "N/A"}
                  </td>

                  {/* End Date - Editable */}
                  <td className="py-3 px-3">
                    {isEditing ? (
                      <DatePicker
                        selected={editForm.endDate}
                        onChange={(date) =>
                          setEditForm({ ...editForm, endDate: date })
                        }
                        dateFormat="dd/MM/yyyy"
                        className="border border-gray-400 rounded px-2 py-1 w-full"
                        placeholderText="Expiry Date"
                        isClearable
                      />
                    ) : (
                      (convertUTCToLocalDateString(p.endDate) ?? "N/A")
                    )}
                  </td>

                  <ProtectedAction
                    module="customer"
                    action="UpdateAssignPackageStatus"
                  >
                    <td className="py-3 px-3">
                      {/* Tailwind Toggle Switch */}
                      <label className="relative inline-block w-12 h-6">
                        <input
                          type="checkbox"
                          className="opacity-0 w-0 h-0 peer"
                          checked={p.status === "active"}
                          onChange={(e) =>
                            changeStatus(
                              p._id,
                              e.target.checked ? "active" : "inactive",
                            )
                          }
                          disabled={isEditing} // Disable while editing
                        />
                        <span className="absolute cursor-pointer inset-0 bg-gray-400 peer-checked:bg-green-500 transition rounded-full"></span>
                        <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition peer-checked:translate-x-6"></span>
                      </label>
                    </td>
                  </ProtectedAction>
                  <ProtectedAction
                    module="customer"
                    action="DeleteAssignPackage"
                  >
                    <td className="py-3 px-3">
                      <div className="flex gap-2 items-center">
                        {isEditing ? (
                          <>
                            <button
                              onClick={async () => {
                                try {
                                  await updateAssignedPackage(p._id, {
                                    customPrice: Number(editForm.customPrice),
                                    endDate: editForm.endDate
                                      ? editForm.endDate.toISOString()
                                      : null,
                                    hasOtt: editForm.hasOtt,
                                    hasIptv: editForm.hasIptv,
                                  });
                                  alert("Package updated successfully!");
                                  setEditingId(null);
                                  loadAssigned(); // Refresh list
                                } catch (err) {
                                  console.log(err);
                                  alert("Failed to update");
                                }
                              }}
                              className="bg-green-600 text-white px-3 py-1 rounded text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditForm({});
                              }}
                              className="bg-gray-500 text-white px-3 py-1 rounded text-sm"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setEditingId(p._id);
                                setEditForm({
                                  customPrice: p.customPrice ?? p.basePrice,
                                  endDate: (() => {
                                    if (!p.endDate) return null;
                                    // Extract YYYY-MM-DD directly to avoid UTC→IST shift
                                    const raw = String(p.endDate);
                                    const datePart = raw.includes("T") ? raw.split("T")[0] : raw.split(" ")[0];
                                    const [y, m, d] = datePart.split("-").map(Number);
                                    return new Date(y, m - 1, d); // local date, no timezone shift
                                  })(),
                                  hasOtt: p.hasOtt || false,
                                  hasIptv: p.hasIptv || false,
                                });
                              }}
                              className="text-blue-600 hover:text-blue-800 text-xl"
                              title="Edit"
                            >
                              ✏️
                            </button>

                            <button
                              onClick={() => handleDeletePackage(p._id)}
                              className="bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </ProtectedAction>
                  <td className="py-3 px-3">
                    <div className="flex flex-col gap-y-2">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isEditing ? editForm.hasOtt : p.hasOtt}
                          onChange={(e) =>
                            isEditing &&
                            setEditForm({
                              ...editForm,
                              hasOtt: e.target.checked,
                            })
                          }
                          disabled={!isEditing}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">OTT</span>
                      </label>

                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isEditing ? editForm.hasIptv : p.hasIptv}
                          onChange={(e) =>
                            isEditing &&
                            setEditForm({
                              ...editForm,
                              hasIptv: e.target.checked,
                            })
                          }
                          disabled={!isEditing}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">IPTV</span>
                      </label>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* ADD NEW ROW */}
            <ProtectedAction module="customer" action="AssignPackage">
              {addRow && (
                <tr className="bg-blue-50 border-b border-gray-300">
                  <td className="py-3 px-3 relative">
                    <SelectorWithSearchAndPagination
                      valKey="name"
                      placeholder="Select Package"
                      selected={newPackage}
                      onSelect={handleOnSelectPackage}
                      getDetails={loadPackages}
                      className="text-sm min-w-52 py-1"
                      cancelClassName="p-[1px]"
                    />
                  </td>

                  <td className="py-3 px-3">
                    <input
                      className="border border-gray-300 rounded px-2 py-1 w-full bg-gray-100"
                      value={newPackage.billType}
                      readOnly
                    />
                  </td>

                  <td className="py-3 px-3">
                    <input
                      type="number"
                      className="border border-gray-300 rounded px-2 py-1 w-full"
                      value={newPackage.customPrice}
                      onChange={(e) =>
                        setNewPackage({
                          ...newPackage,
                          customPrice: e.target.value,
                        })
                      }
                    />
                  </td>

                  <td className="py-3 px-3">
                    <DatePicker
                      selected={newPackage.startDate}
                      defaultDate={newPackage.startDate}
                      placeholderText="End Date"
                      dateFormat="yyyy-MM-dd"
                      className="border border-gray-300 rounded p-1 w-full"
                      readOnly
                    />
                  </td>
                  <td className="py-3 px-3">
                    <DatePicker
                      selected={
                        newPackage.endDate ? new Date(newPackage.endDate) : null
                      }
                      onChange={(date) =>
                        setNewPackage({
                          ...newPackage,
                          endDate: date ? new Date(date).toISOString() : "",
                        })
                      }
                      showMonthDropdown
                      showYearDropdown
                      dropdownMode="select"
                      scrollableYearDropdown
                      popperPlacement="bottom-start"
                      dateFormat="dd/MM/yyyy"
                      placeholderText="dd/mm/yyyy"
                      className="mt-1 p-1 pr-6 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition cursor-pointer text-base w-full"
                      isClearable
                    />
                  </td>

                  <td className="py-3 px-3 text-center">—</td>

                  <td className="py-3 px-3">
                    <button
                      onClick={saveNewPackage}
                      className="bg-green-600 text-white px-4 py-1 rounded-md hover:bg-green-700"
                    >
                      Save
                    </button>
                  </td>
                </tr>
              )}
            </ProtectedAction>
          </tbody>
        </table>
      </div>

      {/* ADD ROW BUTTON */}
      <button
        onClick={() => setAddRow(true)}
        className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700"
      >
        + Add Row
      </button>
    </div>
  );
};

export default UserPackageDetails;
