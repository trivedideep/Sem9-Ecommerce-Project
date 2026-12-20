import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import Loadercomp from "../../../components/Loadercomp";
import {
  useDeleteUserMutation,
  useGetAllUsersQuery,
} from "../../../store/api/userapi";

const AVATAR_PALETTES = [
  { bg: "#eef2ff", color: "#4f46e5" },
  { bg: "#ecfdf5", color: "#059669" },
  { bg: "#fef3c7", color: "#b45309" },
  { bg: "#f3e8ff", color: "#7c3aed" },
  { bg: "#e0f2fe", color: "#0369a1" },
  { bg: "#ffe4e6", color: "#be123c" },
];

const PAGE_SIZE = 10;

const getInitials = (first = "", last = "") => {
  const a = String(first).trim().charAt(0);
  const b = String(last).trim().charAt(0);
  return `${a}${b}` || "U";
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

const Table = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: userData, isLoading, refetch } = useGetAllUsersQuery();
  const [deleteUserMutation] = useDeleteUserMutation();

  const users = useMemo(() => {
    const raw = Array.isArray(userData?.data) ? userData.data : [];
    return raw.map((row, index) => ({
      ...row,
      serialNo: index + 1,
      fullname: `${row.first_name || ""} ${row.last_name || ""}`.trim() || "Unnamed User",
      formattedDate: formatDate(row.createdAt),
    }));
  }, [userData]);

  const stats = useMemo(() => {
    const active = users.filter((u) => u.status === "Active").length;
    return {
      total: users.length,
      active,
      inactive: users.length - active,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && u.status === "Active") ||
        (statusFilter === "Inactive" && u.status !== "Active");
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        u.fullname.toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.mobile || "").toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    try {
      setIsDeleting(true);
      await deleteUserMutation(deleteTarget._id).unwrap();
      setDeleteTarget(null);
      if (typeof refetch === "function") refetch();
    } catch {
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ["Name", "Email", "Mobile", "Role", "Status", "Joined"];
    const rows = filteredUsers.map((u) => [
      `"${u.fullname.replace(/"/g, '""')}"`,
      `"${String(u.email || "").replace(/"/g, '""')}"`,
      `"${String(u.mobile || "")}"`,
      `"${u.isAdmin || "User"}"`,
      `"${u.status || "Inactive"}"`,
      `"${u.formattedDate}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "users-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Summary KPIs */}
      <div className="usr-stats-grid">
        <div className="usr-stat-card">
          <div>
            <p className="usr-stat-label">Total Users</p>
            <p className="usr-stat-value">{stats.total}</p>
          </div>
          <div className="usr-stat-icon indigo">
            <PeopleAltOutlinedIcon style={{ fontSize: 22 }} />
          </div>
        </div>

        <div className="usr-stat-card">
          <div>
            <p className="usr-stat-label">Active Accounts</p>
            <p className="usr-stat-value">{stats.active}</p>
          </div>
          <div className="usr-stat-icon emerald">
            <VerifiedUserOutlinedIcon style={{ fontSize: 22 }} />
          </div>
        </div>

        <div className="usr-stat-card">
          <div>
            <p className="usr-stat-label">Inactive Accounts</p>
            <p className="usr-stat-value">{stats.inactive}</p>
          </div>
          <div className="usr-stat-icon rose">
            <BlockOutlinedIcon style={{ fontSize: 22 }} />
          </div>
        </div>
      </div>

      {/* Main Users Card */}
      <div className="usr-card">
        <div className="usr-toolbar">
          <div className="usr-toolbar-left">
            <div className="usr-search-box">
              <span className="usr-search-icon">
                <SearchRoundedIcon style={{ fontSize: 18 }} />
              </span>
              <input
                type="text"
                className="usr-search-input"
                placeholder="Search by name, email, or mobile..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="usr-filter-pills" role="group" aria-label="Filter by status">
              {["All", "Active", "Inactive"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`usr-filter-pill ${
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
            className="usr-btn-outline"
            onClick={handleExportCsv}
            disabled={filteredUsers.length === 0}
          >
            <FileDownloadOutlinedIcon style={{ fontSize: 18 }} />
            Export CSV
          </button>
        </div>

        {isLoading ? (
          <div className="usr-loading">
            <Loadercomp size={55} />
            <span>Loading users...</span>
          </div>
        ) : paginatedUsers.length === 0 ? (
          <div className="usr-empty">
            <PeopleAltOutlinedIcon style={{ fontSize: 36, opacity: 0.4 }} />
            <span>No users match your current search or filter.</span>
          </div>
        ) : (
          <div className="usr-table-wrap">
            <table className="usr-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Mobile</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((row, idx) => {
                  const palette =
                    AVATAR_PALETTES[idx % AVATAR_PALETTES.length];
                  const isActive = row.status === "Active";
                  const isAdmin =
                    String(row.isAdmin || "").toLowerCase() === "admin";
                  return (
                    <tr key={row._id || idx}>
                      <td>
                        <div className="usr-user-cell">
                          <div
                            className="usr-avatar"
                            style={{
                              background: palette.bg,
                              color: palette.color,
                            }}
                          >
                            {getInitials(row.first_name, row.last_name)}
                          </div>
                          <div>
                            <div className="usr-name">{row.fullname}</div>
                            <div className="usr-email">{row.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="usr-phone">
                          <PhoneOutlinedIcon
                            style={{ fontSize: 14, opacity: 0.6 }}
                          />
                          {row.mobile || "—"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`usr-role ${isAdmin ? "admin" : "user"}`}
                        >
                          {isAdmin ? "Admin" : "Customer"}
                        </span>
                      </td>
                      <td>
                        <span className="usr-date">{row.formattedDate}</span>
                      </td>
                      <td>
                        <span
                          className={`usr-status ${
                            isActive ? "active" : "inactive"
                          }`}
                        >
                          <span className="usr-status-dot" />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="right">
                        <div className="usr-actions">
                          <NavLink
                            to={`/edituser/${row._id}`}
                            className="usr-action-btn edit"
                            title="Edit user"
                          >
                            <EditOutlinedIcon style={{ fontSize: 17 }} />
                          </NavLink>
                          <button
                            type="button"
                            className="usr-action-btn delete"
                            title="Delete user"
                            onClick={() => setDeleteTarget(row)}
                          >
                            <DeleteOutlineRoundedIcon style={{ fontSize: 18 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && filteredUsers.length > 0 && (
          <div className="usr-pagination">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of{" "}
              {filteredUsers.length} users
            </span>
            <div className="usr-page-btns">
              <button
                type="button"
                className="usr-page-btn"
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
                className="usr-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="usr-modal-backdrop"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div className="usr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="usr-modal-icon">
              <WarningAmberRoundedIcon style={{ fontSize: 26 }} />
            </div>
            <h3>Delete User?</h3>
            <p>
              Are you sure you want to permanently remove{" "}
              <strong>{deleteTarget.fullname}</strong>? This action cannot be
              undone.
            </p>
            <div className="usr-modal-actions">
              <button
                type="button"
                className="usr-btn-outline"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="usr-btn-danger"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                {isDeleting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Table;
