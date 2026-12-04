import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaMoneyBillWave, FaSearch } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { getPaymentCollection } from "../../service/payment";
import PaymentFilter from "./PaymentFilter";
import PaymentListSummary from "./PaymentListSummary";

const PAGE_SIZE = 20;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}-${month}-${date.getFullYear()}`;
};

const formatAmount = (value) =>
  `₹-${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function PaymentCollection() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filterParams, setFilterParams] = useState(new URLSearchParams());
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  const filterQuery = filterParams.toString();

  const fetchCollection = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await getPaymentCollection({
        page,
        limit: PAGE_SIZE,
        search,
        filters: filterQuery,
      });
      setItems(response.data?.items || []);
      setTotal(response.data?.total || 0);
      setTotalAmount(response.data?.totalAmount || 0);
      setCurrentPage(page);
    } catch (error) {
      toast.error(error.message || "Failed to fetch payment collection");
      setItems([]);
      setTotal(0);
      setTotalAmount(0);
    } finally {
      setLoading(false);
    }
  }, [filterQuery, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCollection(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchCollection]);

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  return (
    <div className="flex min-h-screen flex-col p-4 md:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Payment Collection</h1>
        </div>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <PaymentListSummary
            countLabel="Total users"
            count={total}
            amountLabel="To collect"
            amount={totalAmount}
            color="orange"
          />
          <div className="relative w-full sm:max-w-sm">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={13} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search user, link ID, or phone..."
              className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <PaymentFilter setSearchParams={setFilterParams} />

      <div className="flex-grow overflow-x-auto rounded-md border bg-white shadow-sm">
        <table className="w-full min-w-[1150px] border-collapse text-left text-sm">
          <thead className="bg-blue-50 text-xs font-semibold text-gray-700">
            <tr>
              <th className="border px-3 py-2 text-center">S.NO</th>
              <th className="border px-3 py-2">USER / LINK ID</th>
              <th className="border px-3 py-2">USER NAME</th>
              <th className="border px-3 py-2">PHONE</th>
              <th className="border px-3 py-2">ADDRESS</th>
              <th className="border px-3 py-2 text-right">BALANCE AMOUNT</th>
              <th className="border px-3 py-2">INVOICE DATE</th>
              <th className="border px-3 py-2">DUE DATE</th>
              <th className="border px-3 py-2">ADD BY</th>
              <th className="border px-3 py-2 text-center">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} className="px-3 py-8 text-center text-gray-500">
                  Loading collection list...
                </td>
              </tr>
            ) : items.length ? (
              items.map((item, index) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="border px-3 py-2 text-center">
                    {startIndex + index + 1}
                  </td>
                  <td className="border px-3 py-2 text-blue-700">
                    <div className="font-medium">{item.username || item.userId || "—"}</div>
                    {item.username && item.userId && (
                      <div className="text-xs text-gray-500">{item.userId}</div>
                    )}
                  </td>
                  <td className="border px-3 py-2">{item.name || "—"}</td>
                  <td className="border px-3 py-2">{item.phone || "—"}</td>
                  <td className="max-w-sm whitespace-normal border px-3 py-2">
                    {item.address || "—"}
                  </td>
                  <td className="border px-3 py-2 text-right font-medium text-red-700">
                    {formatAmount(item.balanceAmount)}
                  </td>
                  <td className="border px-3 py-2">{formatDate(item.invoiceDate)}</td>
                  <td className="border px-3 py-2">{formatDate(item.dueDate)}</td>
                  <td className="border px-3 py-2">
                    <div>{item.addedByName || "—"}</div>
                    {item.addedByType && (
                      <div className="text-xs text-gray-500">{item.addedByType}</div>
                    )}
                  </td>
                  {/* <td className="border px-3 py-2 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/add/payment", {
                          state: {
                            userId: item._id,
                            amountToBePaid: Math.abs(
                              Number(item.walletBalance || 0)
                            ),
                          },
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                    >
                      <FaMoneyBillWave aria-hidden="true" />
                      Pay Now
                    </button>
                  </td> */}
                  <td className="border px-2 py-1 text-center whitespace-nowrap">
  <button
    type="button"
    onClick={() =>
      navigate("/add/payment", {
        state: {
          userId: item._id,
          amountToBePaid: Math.abs(Number(item.walletBalance || 0)),
        },
      })
    }
    className="inline-flex items-center gap-1 rounded bg-green-600 px-1.5 py-1 text-[10px] font-medium leading-none text-white hover:bg-green-700 whitespace-nowrap"
  >
    <FaMoneyBillWave className="text-[10px]" />
    Pay Now
  </button>
</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-3 py-8 text-center text-gray-500">
                  No users with negative wallet balances.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => fetchCollection(currentPage - 1)}
            disabled={loading || currentPage <= 1}
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => fetchCollection(currentPage + 1)}
            disabled={loading || currentPage >= totalPages}
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
