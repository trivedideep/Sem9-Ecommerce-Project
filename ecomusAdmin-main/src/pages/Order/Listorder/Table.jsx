import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import Loadercomp from "../../../components/Loadercomp";
import { useGetAllOrderQuery } from "../../../store/api/orderapi";

const AVATAR_PALETTES = [
  { bg: "#eef2ff", color: "#4f46e5" },
  { bg: "#ecfdf5", color: "#059669" },
  { bg: "#fef3c7", color: "#b45309" },
  { bg: "#f3e8ff", color: "#7c3aed" },
  { bg: "#e0f2fe", color: "#0369a1" },
  { bg: "#ffe4e6", color: "#be123c" },
];

const PAGE_SIZE = 10;

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/);
  const a = parts[0]?.charAt(0) || "";
  const b = parts[1]?.charAt(0) || "";
  return `${a}${b}` || "C";
};

const getStatusVariant = (status = "") => {
  const s = String(status).toLowerCase();
  if (s.includes("deliver") || s.includes("complete")) return "success";
  if (s.includes("pending") || s.includes("confirm")) return "warning";
  if (s.includes("ship") || s.includes("process") || s.includes("dispatch")) {
    return "info";
  }
  if (s.includes("cancel") || s.includes("fail") || s.includes("reject")) {
    return "danger";
  }
  return "neutral";
};

const formatDate = (raw) => {
  if (!raw) return "—";
  const cleaned = String(raw).split("Time")[0];
  const d = new Date(cleaned);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const Table = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const { data: orderData, isLoading } = useGetAllOrderQuery();

  const orders = useMemo(() => {
    const raw = Array.isArray(orderData?.data) ? orderData.data : [];
    return raw.map((row) => {
      const fullname =
        row.user_id == null
          ? "Guest Customer"
          : `${row.user_id.first_name || ""} ${row.user_id.last_name || ""}`.trim() ||
            "Customer";
      return {
        ...row,
        fullname,
        contact: row.user_id?.mobile || "—",
        formattedDate: formatDate(row.createdAt),
      };
    });
  }, [orderData]);

  const stats = useMemo(() => {
    let pending = 0;
    let shipped = 0;
    let delivered = 0;
    orders.forEach((o) => {
      const s = String(o.order_status || "").toLowerCase();
      if (s.includes("deliver")) delivered += 1;
      else if (s.includes("ship")) shipped += 1;
      else if (s.includes("pending")) pending += 1;
    });
    return {
      total: orders.length,
      pending,
      shipped,
      delivered,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const s = String(o.order_status || "").toLowerCase();
      const matchesStatus =
        statusFilter === "All" || s === statusFilter.toLowerCase();
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        String(o.orderid || "").toLowerCase().includes(q) ||
        o.fullname.toLowerCase().includes(q) ||
        String(o.contact || "").toLowerCase().includes(q) ||
        String(o.payment_method || "").toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleExportCsv = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Mobile",
      "Payment Method",
      "Order Date",
      "Total Amount",
      "Status",
    ];
    const rows = filteredOrders.map((o) => [
      `"${String(o.orderid || "")}"`,
      `"${o.fullname.replace(/"/g, '""')}"`,
      `"${String(o.contact || "")}"`,
      `"${String(o.payment_method || "")}"`,
      `"${o.formattedDate}"`,
      `"${Number(o.grand_total_amount || 0)}"`,
      `"${String(o.order_status || "")}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "orders-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Summary KPIs */}
      <div className="ord-stats-grid">
        <div className="ord-stat-card">
          <div>
            <p className="ord-stat-label">Total Orders</p>
            <p className="ord-stat-value">{stats.total}</p>
          </div>
          <div className="ord-stat-icon indigo">
            <ShoppingBagOutlinedIcon style={{ fontSize: 22 }} />
          </div>
        </div>

        <div className="ord-stat-card">
          <div>
            <p className="ord-stat-label">Pending</p>
            <p className="ord-stat-value">{stats.pending}</p>
          </div>
          <div className="ord-stat-icon amber">
            <HourglassTopRoundedIcon style={{ fontSize: 22 }} />
          </div>
        </div>

        <div className="ord-stat-card">
          <div>
            <p className="ord-stat-label">Shipped</p>
            <p className="ord-stat-value">{stats.shipped}</p>
          </div>
          <div className="ord-stat-icon sky">
            <LocalShippingOutlinedIcon style={{ fontSize: 22 }} />
          </div>
        </div>

        <div className="ord-stat-card">
          <div>
            <p className="ord-stat-label">Delivered</p>
            <p className="ord-stat-value">{stats.delivered}</p>
          </div>
          <div className="ord-stat-icon emerald">
            <TaskAltRoundedIcon style={{ fontSize: 22 }} />
          </div>
        </div>
      </div>

      {/* Main Orders Card */}
      <div className="ord-card">
        <div className="ord-toolbar">
          <div className="ord-toolbar-left">
            <div className="ord-search-box">
              <span className="ord-search-icon">
                <SearchRoundedIcon style={{ fontSize: 18 }} />
              </span>
              <input
                type="text"
                className="ord-search-input"
                placeholder="Search order ID, customer, mobile..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="ord-filter-pills" role="group" aria-label="Filter by status">
              {["All", "Pending", "Shipped", "Delivered"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`ord-filter-pill ${
                    statusFilter === status ? "active" : ""
                  }`}
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="ord-btn-outline"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
          >
            <FileDownloadOutlinedIcon style={{ fontSize: 18 }} />
            Export CSV
          </button>
        </div>

        {isLoading ? (
          <div className="ord-loading">
            <Loadercomp size={55} />
            <span>Loading orders...</span>
          </div>
        ) : paginatedOrders.length === 0 ? (
          <div className="ord-empty">
            <ShoppingBagOutlinedIcon style={{ fontSize: 36, opacity: 0.4 }} />
            <span>No orders match your current search or filter.</span>
          </div>
        ) : (
          <div className="ord-table-wrap">
            <table className="ord-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Payment</th>
                  <th>Order Date</th>
                  <th>Status</th>
                  <th className="right">Total</th>
                  <th className="right">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map((row, idx) => {
                  const palette =
                    AVATAR_PALETTES[idx % AVATAR_PALETTES.length];
                  const variant = getStatusVariant(row.order_status);
                  const isDelivered = row.order_status === "Delivered";
                  return (
                    <tr key={row._id || idx}>
                      <td>
                        <span className="ord-id-pill">
                          {row.orderid || "—"}
                        </span>
                      </td>
                      <td>
                        <div className="ord-user-cell">
                          <div
                            className="ord-avatar"
                            style={{
                              background: palette.bg,
                              color: palette.color,
                            }}
                          >
                            {getInitials(row.fullname)}
                          </div>
                          <div>
                            <div className="ord-name">{row.fullname}</div>
                            <div className="ord-phone">{row.contact}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="ord-method-pill">
                          {row.payment_method || "—"}
                        </span>
                      </td>
                      <td>
                        <span className="ord-date">{row.formattedDate}</span>
                      </td>
                      <td>
                        <span className={`ord-status ${variant}`}>
                          <span className="ord-status-dot" />
                          {row.order_status || "Unknown"}
                        </span>
                      </td>
                      <td className="right">
                        <span className="ord-amount">
                          {formatCurrency(row.grand_total_amount)}
                        </span>
                      </td>
                      <td className="right">
                        <NavLink
                          to={`/editorder/${row._id}`}
                          className="ord-action-link"
                        >
                          {isDelivered ? (
                            <>
                              <ReceiptLongOutlinedIcon style={{ fontSize: 15 }} />
                              Invoice
                            </>
                          ) : (
                            <>
                              <EditOutlinedIcon style={{ fontSize: 15 }} />
                              Manage
                            </>
                          )}
                        </NavLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && filteredOrders.length > 0 && (
          <div className="ord-pagination">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredOrders.length)} of{" "}
              {filteredOrders.length} orders
            </span>
            <div className="ord-page-btns">
              <button
                type="button"
                className="ord-page-btn"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span style={{ fontWeight: 600 }}>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="ord-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Table;
