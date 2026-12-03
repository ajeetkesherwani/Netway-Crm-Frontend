import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaEye, FaEllipsisV, FaEdit, FaTrash } from "react-icons/fa";
import { getLeads, deleteLead, updateLead } from "../../service/lead";
import { getLeadStages } from "../../service/leadStage";
import { getZones, getAllSubZones } from "../../service/apiClient";
import { getStaff } from "../../service/staffService";
import { usePermission } from "../../context/PermissionContext";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d)) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${dd}-${mm}-${yyyy} ${hours}:${minutes} ${ampm}`;
}

function ActionMenu({ onView, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const ref = useRef(null);
  const { permissions } = usePermission();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const hasAnyAction =
    permissions?.lead?.View ||
    permissions?.lead?.Edit ||
    permissions?.lead?.Delete;

  if (!hasAnyAction) return null;

  return (
    <div className="relative flex justify-center" ref={ref}>
      <button
        onClick={(event) => {
          const buttonRect = event.currentTarget.getBoundingClientRect();
          setOpenUp(buttonRect.bottom + 140 > window.innerHeight);
          setOpen((value) => !value);
        }}
        className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition"
      >
        <FaEllipsisV size={14} />
      </button>
      {open && (
        <div className={`absolute right-0 ${openUp ? "bottom-full mb-2" : "top-8"} z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[130px]`}>
          {permissions?.lead?.View && (
            <button
              onClick={() => { setOpen(false); onView(); }}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <FaEye size={12} className="text-blue-500" /> View
            </button>
          )}
          {permissions?.lead?.Edit && (
            <button
              onClick={() => { setOpen(false); onEdit(); }}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <FaEdit size={12} className="text-yellow-500" /> Edit
            </button>
          )}
          {permissions?.lead?.Delete && (
            <button
              onClick={() => { setOpen(false); onDelete(); }}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50"
            >
              <FaTrash size={12} /> Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function ConvertedLead() {
  const navigate = useNavigate();
  const { permissions } = usePermission();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 15;

  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [serviceRequired, setServiceRequired] = useState("");
  const [callSource, setCallSource] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [area, setArea] = useState("");
  const [zone, setZone] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [areas, setAreas] = useState([]);
  const [zones, setZones] = useState([]);
  const [stages, setStages] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [updatingLeadId, setUpdatingLeadId] = useState(null);

  const buildFilterParams = useCallback(() => {
    const params = {};
    if (userId) params.userId = userId;
    if (name) params.name = name;
    if (mobile) params.mobile = mobile;
    if (createdBy) params.createdBy = createdBy;
    if (serviceRequired) params.serviceRequired = serviceRequired;
    if (callSource) params.callSource = callSource;
    if (assignTo) params.assignTo = assignTo;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    if (area) params.area = area;
    if (zone) params.zone = zone;
    if (stageFilter) params.stage = stageFilter;
    return params;
  }, [
    userId,
    name,
    mobile,
    createdBy,
    serviceRequired,
    callSource,
    assignTo,
    fromDate,
    toDate,
    area,
    zone,
    stageFilter,
  ]);

  const fetchLeads = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        ...buildFilterParams(),
        page,
        limit,
        converted: true,
      };
      const res = await getLeads(params);
      setLeads(res.data?.leads || []);
      setTotalCount(res.data?.totalCount || 0);
    } catch (err) {
      toast.error("Failed to fetch converted leads");
    } finally {
      setLoading(false);
    }
  }, [buildFilterParams, limit]);

  useEffect(() => {
    Promise.all([getZones(), getAllSubZones(), getLeadStages(), getStaff()])
      .then(([zoneResponse, areaResponse, leadStages, staffResponse]) => {
        setAreas(Array.isArray(zoneResponse?.data) ? zoneResponse.data : []);
        setZones(Array.isArray(areaResponse?.data) ? areaResponse.data : []);
        setStages(leadStages);
        setStaffList(Array.isArray(staffResponse?.data) ? staffResponse.data : []);
      })
      .catch((err) => toast.error(err.message || "Failed to load lead filters"));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setCurrentPage(1);
      fetchLeads(1);
    }, 400);
    return () => clearTimeout(t);
  }, [fetchLeads]);

  const handleStageUpdate = async (lead, nextStage) => {
    if (!nextStage || nextStage === lead.stage) return;

    const result = await Swal.fire({
      title: "Change lead stage?",
      text: `Change stage from "${lead.stage}" to "${nextStage}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Okay",
      cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;

    const formData = new FormData();
    formData.append("stage", nextStage);
    formData.append("isConverted", "true");
    setUpdatingLeadId(lead._id);
    try {
      await updateLead(lead._id, formData);
      toast.success("Lead stage updated");
      if (stageFilter && stageFilter !== nextStage) {
        const page = leads.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage;
        setCurrentPage(page);
        await fetchLeads(page);
      } else {
        setLeads((current) =>
          current.map((item) =>
            item._id === lead._id ? { ...item, stage: nextStage, isConverted: true } : item
          )
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to update lead stage");
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Lead?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      try {
        await deleteLead(id);
        toast.success("Lead deleted");
        fetchLeads(currentPage);
      } catch (err) {
        toast.error(err.message || "Delete failed");
      }
    }
  };

  const totalPages = Math.ceil(totalCount / limit);

  const resetFilters = () => {
    const hadFilters = Boolean(
      userId || name || mobile || createdBy || serviceRequired || callSource ||
      assignTo || fromDate || toDate || area || zone || stageFilter
    );
    setUserId("");
    setName("");
    setMobile("");
    setCreatedBy("");
    setServiceRequired("");
    setCallSource("");
    setAssignTo("");
    setFromDate("");
    setToDate("");
    setArea("");
    setZone("");
    setStageFilter("");
    setCurrentPage(1);
    if (!hadFilters) fetchLeads(1);
  };

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Converted Leads</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Showing leads marked as converted &nbsp;·&nbsp;
            Total: <strong>{totalCount}</strong>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl shadow-sm p-4 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">User ID</label>
            <input
              type="text"
              placeholder="Search user ID..."
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <FaSearch size={11} />
              </span>
              <input
                type="text"
                placeholder="Search contact name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border rounded-lg pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Contact Number</label>
            <input
              type="text"
              placeholder="Search mobile..."
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Created By</label>
            <input
              type="text"
              placeholder="Search creator..."
              value={createdBy}
              onChange={(e) => setCreatedBy(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Service Required</label>
            <input
              type="text"
              placeholder="Search service..."
              value={serviceRequired}
              onChange={(e) => setServiceRequired(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Call Source</label>
            <select
              value={callSource}
              onChange={(e) => setCallSource(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Call Sources</option>
              {["Phone", "Email", "Web", "Walk-in", "Other", "MobileApp"].map((source) => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Assign To</label>
            <select
              value={assignTo}
              onChange={(e) => setAssignTo(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Staff</option>
              {staffList.map((staff) => (
                <option key={staff._id} value={staff._id}>{staff.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Area</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Areas</option>
              {areas.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.zoneName || item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Zone</label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Zones</option>
              {zones.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name || item.subZoneName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Stage</label>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Stages</option>
              {stages.map((item) => (
                <option key={item._id} value={item.leadName}>
                  {item.leadName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="mt-4">
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl shadow-sm flex-1 overflow-visible">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading...</div>
        ) : leads.length === 0 ? (
          <div className="p-10 text-center text-gray-400">No converted leads found.</div>
        ) : (
          <div className="w-full min-w-0">
            <table className="w-full table-fixed text-xs text-left [&_th]:px-1.5 [&_td]:px-1.5 [&_th]:py-2 [&_td]:py-2 [&_td]:break-words">
              <thead className="bg-green-50 text-gray-600 uppercase text-xs font-semibold">
                <tr>
                  <th className="py-3 px-4 border-b">S No</th>
                  <th className="py-3 px-4 border-b">User ID</th>
                  <th className="py-3 px-4 border-b">Contact Name</th>
                  <th className="py-3 px-4 border-b">Contact Number</th>
                  <th className="py-3 px-4 border-b">Creation Date/Time</th>
                  <th className="py-3 px-4 border-b">Convert Date/Time</th>
                  <th className="py-3 px-4 border-b">Created By</th>
                  <th className="py-3 px-4 border-b">Service Required</th>
                  <th className="py-3 px-4 border-b">Assign To</th>
                  <th className="py-3 px-4 border-b">Call Source</th>
                  <th className="py-3 px-4 border-b">Area</th>
                  <th className="py-3 px-4 border-b">Zone</th>
                  <th className="py-3 px-4 border-b">Stage</th>
                  <th className="py-3 px-4 border-b">Severity</th>
                  <th className="py-3 px-4 border-b text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead, idx) => (
                  <tr key={lead._id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-2.5 px-4 text-gray-500">
                      {(currentPage - 1) * limit + idx + 1}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-green-700 font-semibold">
                      {lead.leadNumber || lead._id}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-gray-800">
                      <div>{lead.contactName}</div>
                      {lead.company && (
                        <div className="text-xs text-gray-400">{lead.company}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.contactNumber}</td>
                    <td className="py-2.5 px-4 text-gray-500 text-xs">
                      {formatDate(lead.createdAt)}
                    </td>
                    <td className="py-2.5 px-4 text-gray-500 text-xs">
                      {formatDate(lead.convertedAt || lead.updatedAt)}
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">
                      {lead.createdByName || "—"}
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.serviceRequired || "—"}</td>
                    <td className="py-2.5 px-4 text-gray-600">
                      {Array.isArray(lead.assignedTo) && lead.assignedTo.length
                        ? lead.assignedTo.filter(Boolean).join(", ")
                        : <span className="text-gray-400 italic text-xs">Unassigned</span>}
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.callSource}</td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.area || "-"}</td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.zone || "-"}</td>
                    <td className="py-2.5 px-4">
                      <select
                        value={lead.stage || ""}
                        onChange={(event) => handleStageUpdate(lead, event.target.value)}
                        disabled={
                          updatingLeadId === lead._id || !permissions?.lead?.Edit
                        }
                        className="max-w-full rounded border border-gray-300 bg-white px-1 py-1 text-xs disabled:opacity-50"
                      >
                        {!lead.stage && <option value="">Select stage</option>}
                        {lead.stage &&
                          !stages.some((item) => item.leadName === lead.stage) && (
                            <option value={lead.stage}>{lead.stage}</option>
                          )}
                        {stages.map((item) => (
                          <option key={item._id} value={item.leadName}>
                            {item.leadName}
                          </option>
                        ))}
                      </select>
                      {updatingLeadId === lead._id && (
                        <span className="ml-1 text-xs text-gray-500">Saving</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        lead.severity === "Critical" ? "bg-red-100 text-red-700" :
                        lead.severity === "High" ? "bg-orange-100 text-orange-700" :
                        lead.severity === "Medium" ? "bg-yellow-100 text-yellow-700" :
                        "bg-green-100 text-green-700"
                      }`}>
                        {lead.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <ActionMenu
                        onView={() => navigate(`/sales/lead/view/${lead._id}`)}
                        onEdit={() => navigate(`/sales/lead/edit/${lead._id}`)}
                        onDelete={() => handleDelete(lead._id)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-4">
          <button
            onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); fetchLeads(currentPage - 1); }}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-100 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); fetchLeads(currentPage + 1); }}
            disabled={currentPage === totalPages}
            className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-100 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
