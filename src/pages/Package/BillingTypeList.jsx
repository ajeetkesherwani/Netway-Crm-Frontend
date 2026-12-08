import { useCallback, useEffect, useRef, useState } from "react";
import { FaEdit, FaEllipsisV, FaPlus, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import ProtectedAction from "../../components/ProtectedAction";
import { usePermission } from "../../context/PermissionContext";
import {
  createBillingType,
  deleteBillingType,
  getBillingTypes,
  updateBillingType,
} from "../../service/billingType";

export default function BillingTypeList() {
  const { permissions } = usePermission();
  const [billingTypes, setBillingTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [name, setName] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const menuRef = useRef(null);

  const canEdit = Boolean(permissions.package?.BillingTypeEdit);
  const canDelete = Boolean(permissions.package?.BillingTypeDelete);

  const fetchBillingTypes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getBillingTypes();
      setBillingTypes(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      toast.error(error.message || "Failed to load billing types");
      setBillingTypes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBillingTypes();
  }, [fetchBillingTypes]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openCreateForm = () => {
    setEditingType(null);
    setName("");
    setIsFormOpen(true);
  };

  const openEditForm = (billingType) => {
    setEditingType(billingType);
    setName(billingType.name || "");
    setIsFormOpen(true);
    setOpenMenuId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Billing type name is required");
      return;
    }

    setSaving(true);
    try {
      if (editingType) {
        await updateBillingType(editingType._id, { name: trimmedName });
        toast.success("Billing type updated");
      } else {
        await createBillingType({ name: trimmedName });
        toast.success("Billing type created");
      }
      setIsFormOpen(false);
      await fetchBillingTypes();
    } catch (error) {
      toast.error(error.message || "Failed to save billing type");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (billingType) => {
    if (!window.confirm(`Delete "${billingType.name}"?`)) return;

    try {
      await deleteBillingType(billingType._id);
      toast.success("Billing type deleted");
      setOpenMenuId(null);
      await fetchBillingTypes();
    } catch (error) {
      toast.error(error.message || "Failed to delete billing type");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Billing Types</h1>
          <p className="mt-1 text-sm text-gray-500">Manage package billing types.</p>
        </div>
        <ProtectedAction module="package" action="BillingTypeCreate">
          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <FaPlus /> Add Billing Type
          </button>
        </ProtectedAction>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label htmlFor="billing-type-name" className="mb-2 block text-sm font-medium text-gray-700">
                Billing Type Name
              </label>
              <input
                id="billing-type-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm sm:max-w-md"
                placeholder="Enter billing type name"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingType ? "Update" : "Create"}
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              disabled={saving}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div
        ref={menuRef}
        className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
      >
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading billing types...</div>
        ) : billingTypes.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No billing types have been created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">S. No</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Created At</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {billingTypes.map((billingType, index) => (
                  <tr key={billingType._id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{billingType.name}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {billingType.createdAt
                        ? new Date(billingType.createdAt).toLocaleString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {(canEdit || canDelete) && (
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId(openMenuId === billingType._id ? null : billingType._id)
                            }
                            aria-label={`Actions for ${billingType.name}`}
                            aria-expanded={openMenuId === billingType._id}
                            className="rounded p-2 text-gray-600 hover:bg-gray-100"
                          >
                            <FaEllipsisV />
                          </button>
                          {openMenuId === billingType._id && (
                            <div className="absolute right-0 z-10 mt-1 w-36 rounded-md border border-gray-200 bg-white py-1 text-left shadow-lg">
                              {canEdit && (
                                <ProtectedAction module="package" action="BillingTypeEdit">
                                  <button
                                    type="button"
                                    onClick={() => openEditForm(billingType)}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                  >
                                    <FaEdit /> Edit
                                  </button>
                                </ProtectedAction>
                              )}
                              {canDelete && (
                                <ProtectedAction module="package" action="BillingTypeDelete">
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(billingType)}
                                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                  >
                                    <FaTrash /> Delete
                                  </button>
                                </ProtectedAction>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
