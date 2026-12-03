import { useCallback, useEffect, useState } from "react";
import { FaEdit, FaPlus, FaSearch, FaTrash } from "react-icons/fa";
import toast from "react-hot-toast";
import ProtectedAction from "../../components/ProtectedAction";
import {
  createHardwareType,
  deleteHardwareType,
  getHardwareTypeList,
  updateHardwareType,
} from "../../service/hardwareType";

const PAGE_SIZE = 10;

export default function HardwareTypeList() {
  const [hardwareTypes, setHardwareTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [name, setName] = useState("");

  const fetchHardwareTypes = useCallback(async (requestedPage, searchName) => {
    setLoading(true);
    try {
      const response = await getHardwareTypeList({
        name: searchName,
        page: requestedPage,
        limit: PAGE_SIZE,
      });
      const list = Array.isArray(response?.data) ? response.data : [];
      setHardwareTypes(list);
      setTotal(Number(response?.total) || 0);
      setTotalPages(Math.max(1, Number(response?.totalPages) || 1));
      setPage(Math.max(1, Number(response?.page) || requestedPage));
    } catch (error) {
      toast.error(error.message || "Failed to load hardware types");
      setHardwareTypes([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHardwareTypes(page, appliedSearch);
  }, [page, appliedSearch, fetchHardwareTypes]);

  const openCreateForm = () => {
    setEditingType(null);
    setName("");
    setIsFormOpen(true);
  };

  const openEditForm = (hardwareType) => {
    setEditingType(hardwareType);
    setName(hardwareType.name || "");
    setIsFormOpen(true);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Hardware type name is required");
      return;
    }

    setSaving(true);
    try {
      if (editingType) {
        await updateHardwareType(editingType._id, { name: trimmedName });
        toast.success("Hardware type updated");
      } else {
        await createHardwareType({ name: trimmedName });
        toast.success("Hardware type created");
      }
      setIsFormOpen(false);
      await fetchHardwareTypes(page, appliedSearch);
    } catch (error) {
      toast.error(error.message || "Failed to save hardware type");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (hardwareType) => {
    if (!window.confirm(`Delete "${hardwareType.name}"?`)) return;

    try {
      await deleteHardwareType(hardwareType._id);
      toast.success("Hardware type deleted");
      await fetchHardwareTypes(page, appliedSearch);
    } catch (error) {
      toast.error(error.message || "Failed to delete hardware type");
    }
  };

  const firstItem = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastItem = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Hardware Types</h1>
          <p className="mt-1 text-sm text-gray-500">Manage hardware type options.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <form onSubmit={handleSearch} className="flex">
            <label className="relative">
              <span className="sr-only">Search hardware type name</span>
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name"
                className="w-full rounded-l-md border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm sm:w-64"
              />
            </label>
            <button
              type="submit"
              className="rounded-r-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              aria-label="Search hardware types"
            >
              Search
            </button>
          </form>
          <ProtectedAction module="setting" action="HardwareCreate">
            <button
              type="button"
              onClick={openCreateForm}
              className="flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <FaPlus /> Add Hardware Type
            </button>
          </ProtectedAction>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading hardware types...
          </div>
        ) : hardwareTypes.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            {appliedSearch
              ? "No matching hardware types found."
              : "No hardware types have been created yet."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">S. No</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Created At</th>
                  {/* <th className="px-4 py-3">Created By ID</th> */}
                  <th className="px-4 py-3">Created By</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {hardwareTypes.map((hardwareType, index) => (
                  <tr
                    key={hardwareType._id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-gray-500">
                      {(page - 1) * PAGE_SIZE + index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {hardwareType.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {hardwareType.createdAt
                        ? new Date(hardwareType.createdAt).toLocaleString()
                        : "—"}
                    </td>
                    {/* <td className="px-4 py-3 text-gray-600">
                      {hardwareType.createdById || "—"}
                    </td> */}
                    <td className="px-4 py-3 text-gray-600">
                      {hardwareType.createdByRole || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <ProtectedAction module="setting" action="HardwareUpdate">
                          <button
                            type="button"
                            onClick={() => openEditForm(hardwareType)}
                            aria-label={`Edit ${hardwareType.name}`}
                            className="rounded p-2 text-indigo-600 hover:bg-indigo-50"
                          >
                            <FaEdit />
                          </button>
                        </ProtectedAction>
                        <ProtectedAction module="setting" action="HardwareRemove">
                          <button
                            type="button"
                            onClick={() => handleDelete(hardwareType)}
                            aria-label={`Delete ${hardwareType.name}`}
                            className="rounded p-2 text-red-600 hover:bg-red-50"
                          >
                            <FaTrash />
                          </button>
                        </ProtectedAction>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">
          Showing {firstItem}–{lastItem} of {total} hardware types
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
            disabled={page <= 1 || loading}
            className="rounded border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() =>
              setPage((currentPage) => Math.min(totalPages, currentPage + 1))
            }
            disabled={page >= totalPages || loading}
            className="rounded border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 className="mb-5 text-lg font-semibold text-gray-800">
              {editingType ? "Update Hardware Type" : "Add Hardware Type"}
            </h2>
            <label className="block text-sm font-medium text-gray-700">
              Name
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 font-normal"
              />
            </label>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                disabled={saving}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <ProtectedAction
                module="setting"
                action={editingType ? "HardwareUpdate" : "HardwareCreate"}
              >
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingType
                      ? "Update Hardware Type"
                      : "Create Hardware Type"}
                </button>
              </ProtectedAction>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
