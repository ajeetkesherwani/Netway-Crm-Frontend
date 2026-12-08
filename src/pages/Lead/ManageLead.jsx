import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSearch,
  FaPlus,
  FaEllipsisV,
  FaEye,
  FaEdit,
  FaTrash,
  FaDownload,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import { getLeads, deleteLead } from "../../service/lead";
import { getLeadStages } from "../../service/leadStage";
import { getZones, getAllSubZones } from "../../service/apiClient";
import ProtectedAction from "../../components/ProtectedAction";
import { usePermission } from "../../context/PermissionContext";
import toast from "react-hot-toast";
import Swal from "sweetalert2";

// Stage removed, adding categories if needed, but for now just New Connection Request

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

const stageBadge = (stage) => {
  const map = {
    New: "bg-blue-100 text-blue-700",
    Contacted: "bg-yellow-100 text-yellow-700",
    Qualified: "bg-purple-100 text-purple-700",
    Converted: "bg-green-100 text-green-700",
    Lost: "bg-red-100 text-red-700",
  };
  return `px-2 py-0.5 rounded text-xs font-semibold ${map[stage] || "bg-gray-100 text-gray-600"}`;
};

const severityBadge = (sev) => {
  const map = {
    Low: "bg-green-100 text-green-700",
    Medium: "bg-yellow-100 text-yellow-700",
    High: "bg-orange-100 text-orange-700",
    Critical: "bg-red-100 text-red-700",
  };
  return `px-2 py-0.5 rounded text-xs font-semibold ${map[sev] || "bg-gray-100 text-gray-600"}`;
};

export default function ManageLead() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 15;

  // Filters
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [server, setServer] = useState("");
  const [createdBy, setCreatedBy] = useState("");
  const [area, setArea] = useState("");
  const [zone, setZone] = useState("");
  const [stage, setStage] = useState("");
  const [areas, setAreas] = useState([]);
  const [zones, setZones] = useState([]);
  const [stages, setStages] = useState([]);
  const [exporting, setExporting] = useState(false);

  const buildFilterParams = useCallback(() => {
    const params = {};
    if (name) params.name = name;
    if (mobile) params.mobile = mobile;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    if (server) params.server = server;
    if (createdBy) params.createdBy = createdBy;
    if (area) params.area = area;
    if (zone) params.zone = zone;
    if (stage) params.stage = stage;
    return params;
  }, [name, mobile, fromDate, toDate, server, createdBy, area, zone, stage]);

  const fetchLeads = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        ...buildFilterParams(),
        page,
        limit,
        converted: false,
      };
      const res = await getLeads(params);
      setLeads(res.data?.leads || []);
      setTotalCount(res.data?.totalCount || 0);
    } catch (err) {
      toast.error("Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  }, [buildFilterParams, limit]);

  useEffect(() => {
    Promise.all([getZones(), getAllSubZones(), getLeadStages()])
      .then(([zoneResponse, areaResponse, leadStages]) => {
        setAreas(Array.isArray(zoneResponse?.data) ? zoneResponse.data : []);
        setZones(Array.isArray(areaResponse?.data) ? areaResponse.data : []);
        setStages(leadStages);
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

  const exportLeads = async () => {
    setExporting(true);
    try {
      const exportLimit = 500;
      const firstResponse = await getLeads({
        ...buildFilterParams(),
        page: 1,
        limit: exportLimit,
        converted: false,
      });
      const exportData = firstResponse.data?.leads || [];
      const totalPages = firstResponse.data?.totalPages || 1;
      for (let page = 2; page <= totalPages; page += 1) {
        const response = await getLeads({
          ...buildFilterParams(),
          page,
          limit: exportLimit,
          converted: false,
        });
        exportData.push(...(response.data?.leads || []));
      }

      const worksheet = XLSX.utils.json_to_sheet(
        exportData.map((lead, index) => ({
          "S. No.": index + 1,
          "User ID": lead.leadNumber || lead._id,
          Name: lead.contactName || "",
          Mobile: lead.contactNumber || "",
          "Created By": lead.createdByName || "",
          "Creator ID": lead.createdById || "",
          Server: lead.serverName || "",
          Area: lead.area || "",
          Zone: lead.zone || "",
          Stage: lead.stage || "",
          "Service Required": lead.serviceRequired || "",
          "Call Source": lead.callSource || "",
          "Created Date/Time": formatDate(lead.createdAt),
        }))
      );
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Manage Leads");
      XLSX.writeFile(workbook, "manage-leads.xlsx");
    } catch (err) {
      toast.error(err.message || "Failed to export leads");
    } finally {
      setExporting(false);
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
      name || mobile || fromDate || toDate || server || createdBy || area || zone || stage
    );
    setName("");
    setMobile("");
    setFromDate("");
    setToDate("");
    setServer("");
    setCreatedBy("");
    setArea("");
    setZone("");
    setStage("");
    setCurrentPage(1);
    if (!hadFilters) fetchLeads(1);
  };

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Leads</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Total: <strong>{totalCount}</strong> leads
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ProtectedAction module="lead" action="Create">
            <button
              onClick={() => navigate("/sales/lead/create")}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold"
            >
              <FaPlus size={12} /> Add Lead
            </button>
          </ProtectedAction>
          <button
            type="button"
            onClick={exportLeads}
            disabled={exporting}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaDownload size={12} />
            {exporting ? "Preparing Excel..." : "Download as Excel"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border rounded-xl shadow-sm p-4 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <FaSearch size={11} />
              </span>
              <input
                type="text"
                placeholder="Search name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border rounded-lg pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Mobile</label>
            <input
              type="text"
              placeholder="Search mobile..."
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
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
          {/* <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Server</label>
            <input
              type="text"
              placeholder="Search server..."
              value={server}
              onChange={(e) => setServer(e.target.value)}
              className="w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div> */}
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
              value={stage}
              onChange={(e) => setStage(e.target.value)}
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
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCurrentPage(1);
              fetchLeads(1);
            }}
            className="flex items-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          >
            <FaSearch size={12} /> Search
          </button>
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
          <div className="p-10 text-center text-gray-400">No leads found.</div>
        ) : (
          <div className="w-full min-w-0">
            <table className="w-full table-fixed text-xs text-left [&_th]:px-1.5 [&_td]:px-1.5 [&_th]:py-2 [&_td]:py-2 [&_td]:break-words">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs font-semibold">
                <tr>
                  <th className="py-3 px-4 border-b">S. N</th>
                  <th className="py-3 px-4 border-b">Lead No.</th>
                  <th className="py-3 px-4 border-b">Contact</th>
                  <th className="py-3 px-4 border-b">Mobile</th>
                  <th className="py-3 px-4 border-b">Category</th>
                  <th className="py-3 px-4 border-b">Stage</th>
                  <th className="py-3 px-4 border-b">Severity</th>
                  <th className="py-3 px-4 border-b">Source</th>
                  <th className="py-3 px-4 border-b">Area</th>
                  <th className="py-3 px-4 border-b">Zone</th>
                  <th className="py-3 px-4 border-b">Assigned To</th>
                  <th className="py-3 px-4 border-b">Created</th>
                  <th className="py-3 px-4 border-b text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead, idx) => (
                  <tr key={lead._id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-2.5 px-4 text-gray-500">
                      {(currentPage - 1) * limit + idx + 1}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-blue-700 font-semibold">
                      {lead.leadNumber}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-gray-800">
                      <div>{lead.contactName}</div>
                      {lead.company && (
                        <div className="text-xs text-gray-400">{lead.company}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.contactNumber}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded font-semibold">{lead.category || "-"}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={stageBadge(lead.stage)}>{lead.stage || "—"}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={severityBadge(lead.severity)}>{lead.severity}</span>
                    </td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.callSource}</td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.area || "-"}</td>
                    <td className="py-2.5 px-4 text-gray-600">{lead.zone || "-"}</td>
                    <td className="py-2.5 px-4 text-gray-600">
                      {lead.assignedTo || <span className="text-gray-400 italic text-xs">Unassigned</span>}
                    </td>
                    <td className="py-2.5 px-4 text-gray-500 text-xs">
                      {formatDate(lead.createdAt)}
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
