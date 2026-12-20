import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import CurrencyRupeeRoundedIcon from "@mui/icons-material/CurrencyRupeeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import Breadcupdash from "../../components/Breadcupdash";
import Loadercomp from "../../components/Loadercomp";
import { useTheme } from "../../context/ThemeContext";
import { useCountinfoQuery } from "../../store/api/webinfoapi";
import { useGetOrderAnalyticsQuery } from "../../store/api/orderapi";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./Dashboard.css";

const CATEGORY_COLORS = [
  "#4f46e5",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f43f5e",
  "#14b8a6",
];

const AVATAR_PALETTES = [
  { bg: "#eef2ff", color: "#4f46e5" },
  { bg: "#ecfdf5", color: "#059669" },
  { bg: "#fef3c7", color: "#b45309" },
  { bg: "#f3e8ff", color: "#7c3aed" },
  { bg: "#e0f2fe", color: "#0369a1" },
  { bg: "#ffe4e6", color: "#be123c" },
];

const RANGE_OPTIONS = [
  { label: "7D", value: 7 },
  { label: "14D", value: 14 },
  { label: "30D", value: 30 },
  { label: "90D", value: 90 },
];

const LIST_PAGE_SIZE = 5;

const formatCurrencyTick = (value) => {
  const abs = Math.abs(value);
  if (abs >= 10000000) {
    const v = value / 10000000;
    return `₹${Number.isInteger(v) ? v : v.toFixed(1)}Cr`;
  }
  if (abs >= 100000) {
    const v = value / 100000;
    return `₹${Number.isInteger(v) ? v : v.toFixed(1)}L`;
  }
  if (abs >= 1000) {
    const v = value / 1000;
    return `₹${Number.isInteger(v) ? v : v.toFixed(1)}K`;
  }
  return `₹${value}`;
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getStatusVariant = (status = "") => {
  const s = String(status).toLowerCase();
  if (s.includes("deliver") || s.includes("complete") || s.includes("paid")) {
    return "success";
  }
  if (s.includes("pending") || s.includes("hold") || s.includes("confirm")) {
    return "warning";
  }
  if (s.includes("ship") || s.includes("process") || s.includes("dispatch")) {
    return "info";
  }
  if (s.includes("cancel") || s.includes("fail") || s.includes("reject")) {
    return "danger";
  }
  return "neutral";
};

const getInitials = (first = "", last = "") => {
  const a = String(first).trim().charAt(0);
  const b = String(last).trim().charAt(0);
  return `${a}${b}` || "U";
};

const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0].value;
  return (
    <div className="dash-tooltip">
      <p className="dash-tooltip-label">{label}</p>
      <p className="dash-tooltip-value">{formatter ? formatter(val) : val}</p>
    </div>
  );
};

const Dashboard = () => {
  const { isDark } = useTheme();
  const [days, setDays] = useState(30);
  const [customersPage, setCustomersPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const gridStroke = isDark ? "rgba(148, 163, 184, 0.14)" : "#edf1f7";
  const axisTickColor = isDark ? "#64748b" : "#94a3b8";
  const donutStroke = isDark ? "#111827" : "#ffffff";

  const { data, isLoading } = useCountinfoQuery();
  const { data: analyticsData, isLoading: analyticsLoading } =
    useGetOrderAnalyticsQuery({ days });

  const safeData = {
    user: data?.user ?? 0,
    category: data?.category ?? 0,
    order: data?.order ?? 0,
    latestUsers: Array.isArray(data?.latestUsers) ? data.latestUsers : [],
    latestOrders: Array.isArray(data?.latestOrders) ? data.latestOrders : [],
  };

  const salesChartData = useMemo(
    () =>
      (analyticsData?.dayWiseSales ?? []).map((entry) => ({
        ...entry,
        label: entry.date ? entry.date.slice(5) : "",
      })),
    [analyticsData]
  );

  const ordersChartData = useMemo(
    () =>
      (analyticsData?.dayWiseOrders ?? []).map((entry) => ({
        ...entry,
        label: entry.date ? entry.date.slice(5) : "",
      })),
    [analyticsData]
  );

  const userChartData = useMemo(
    () =>
      (analyticsData?.cumulativeUsers ?? []).map((entry) => ({
        ...entry,
        label: entry.date ? entry.date.slice(5) : "",
      })),
    [analyticsData]
  );

  const categoryPieData = useMemo(
    () =>
      (analyticsData?.topCategories ?? [])
        .map((item) => ({
          name: item.name,
          value: Number(item.totalQuantity || 0),
        }))
        .filter((entry) => entry.value > 0),
    [analyticsData]
  );

  const totalPeriodRevenue = useMemo(
    () =>
      salesChartData.reduce(
        (sum, entry) => sum + Number(entry.totalSales || 0),
        0
      ),
    [salesChartData]
  );

  const totalPeriodOrders = useMemo(
    () =>
      ordersChartData.reduce(
        (sum, entry) => sum + Number(entry.totalOrders || 0),
        0
      ),
    [ordersChartData]
  );

  const latestUserGrowthCount = useMemo(() => {
    if (!userChartData.length) return safeData.user;
    return Number(userChartData[userChartData.length - 1].totalUsers || 0);
  }, [userChartData, safeData.user]);

  const totalCategoryUnits = useMemo(
    () => categoryPieData.reduce((sum, item) => sum + item.value, 0),
    [categoryPieData]
  );

  const customersTotalPages = Math.max(
    1,
    Math.ceil(safeData.latestUsers.length / LIST_PAGE_SIZE)
  );
  const safeCustomersPage = Math.min(customersPage, customersTotalPages);
  const paginatedCustomers = safeData.latestUsers.slice(
    (safeCustomersPage - 1) * LIST_PAGE_SIZE,
    safeCustomersPage * LIST_PAGE_SIZE
  );

  const ordersTotalPages = Math.max(
    1,
    Math.ceil(safeData.latestOrders.length / LIST_PAGE_SIZE)
  );
  const safeOrdersPage = Math.min(ordersPage, ordersTotalPages);
  const paginatedOrders = safeData.latestOrders.slice(
    (safeOrdersPage - 1) * LIST_PAGE_SIZE,
    safeOrdersPage * LIST_PAGE_SIZE
  );

  if (isLoading || (analyticsLoading && !analyticsData)) {
    return (
      <div className="dash-loading">
        <Loadercomp size={60} />
        <span>Loading dashboard insights...</span>
      </div>
    );
  }

  return (
    <div className="dash-wrapper">
      <Breadcupdash name="Dashboard" />

      {/* Toolbar: Range Switcher */}
      <div className="dash-toolbar">
        <span className="dash-section-label">
          <span className="dash-section-dot" />
          Performance Overview
        </span>
        <div
          className="dash-range-pills"
          role="group"
          aria-label="Analytics range"
        >
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`dash-range-pill ${days === opt.value ? "active" : ""}`}
              onClick={() => setDays(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dash-kpi-grid">
        <div className="dash-kpi-card hero">
          <div className="dash-kpi-top">
            <p className="dash-kpi-label">Revenue ({days} Days)</p>
            <div className="dash-kpi-icon">
              <CurrencyRupeeRoundedIcon style={{ fontSize: 22 }} />
            </div>
          </div>
          <p className="dash-kpi-value">{formatCurrency(totalPeriodRevenue)}</p>
          <div className="dash-kpi-footer">
            <span className="dash-kpi-pill">Period Sales</span>
            <span className="dash-kpi-meta">{totalPeriodOrders} orders</span>
          </div>
        </div>

        <div className="dash-kpi-card amber">
          <div className="dash-kpi-top">
            <p className="dash-kpi-label">Total Orders</p>
            <div className="dash-kpi-icon amber">
              <ShoppingBagOutlinedIcon style={{ fontSize: 21 }} />
            </div>
          </div>
          <p className="dash-kpi-value">
            {Number(safeData.order).toLocaleString("en-IN")}
          </p>
          <div className="dash-kpi-footer">
            <span className="dash-kpi-pill amber">All-time</span>
            <span className="dash-kpi-meta">Orders placed</span>
          </div>
        </div>

        <div className="dash-kpi-card sky">
          <div className="dash-kpi-top">
            <p className="dash-kpi-label">Total Customers</p>
            <div className="dash-kpi-icon sky">
              <PeopleAltOutlinedIcon style={{ fontSize: 21 }} />
            </div>
          </div>
          <p className="dash-kpi-value">
            {Number(safeData.user).toLocaleString("en-IN")}
          </p>
          <div className="dash-kpi-footer">
            <span className="dash-kpi-pill sky">Registered</span>
            <span className="dash-kpi-meta">Active accounts</span>
          </div>
        </div>

        <div className="dash-kpi-card violet">
          <div className="dash-kpi-top">
            <p className="dash-kpi-label">Total Categories</p>
            <div className="dash-kpi-icon violet">
              <CategoryOutlinedIcon style={{ fontSize: 21 }} />
            </div>
          </div>
          <p className="dash-kpi-value">
            {Number(safeData.category).toLocaleString("en-IN")}
          </p>
          <div className="dash-kpi-footer">
            <span className="dash-kpi-pill violet">Catalog</span>
            <span className="dash-kpi-meta">Product groups</span>
          </div>
        </div>
      </div>

      {/* Primary Charts Row */}
      <div className="dash-charts-row">
        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Sales Revenue</h2>
              <p className="dash-card-subtitle">Daily revenue performance</p>
            </div>
            <span className="dash-card-badge">Last {days} days</span>
          </div>
          <div className="dash-card-metric">
            <span className="dash-card-metric-val">
              {formatCurrency(totalPeriodRevenue)}
            </span>
            <span className="dash-card-metric-tag">total in period</span>
          </div>
          {salesChartData.length === 0 ? (
            <div className="dash-empty">
              <BarChartRoundedIcon style={{ fontSize: 32, opacity: 0.4 }} />
              <span>No sales data available for this period.</span>
            </div>
          ) : (
            <div className="dash-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={salesChartData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashSalesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisTickColor, fontSize: 11.5 }}
                    dy={8}
                    minTickGap={16}
                  />
                  <YAxis
                    tickFormatter={formatCurrencyTick}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisTickColor, fontSize: 11.5 }}
                  />
                  <Tooltip
                    content={
                      <CustomTooltip
                        formatter={(val) => `${formatCurrency(val)} sales`}
                      />
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="totalSales"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fill="url(#dashSalesGrad)"
                    activeDot={{
                      r: 5,
                      strokeWidth: 2,
                      stroke: "#ffffff",
                      fill: "#4f46e5",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Daily Orders</h2>
              <p className="dash-card-subtitle">Order volume trend</p>
            </div>
            <span className="dash-card-badge">Last {days} days</span>
          </div>
          <div className="dash-card-metric">
            <span className="dash-card-metric-val">
              {totalPeriodOrders.toLocaleString("en-IN")}
            </span>
            <span className="dash-card-metric-tag">orders placed</span>
          </div>
          {ordersChartData.length === 0 ? (
            <div className="dash-empty">
              <BarChartRoundedIcon style={{ fontSize: 32, opacity: 0.4 }} />
              <span>No orders recorded in this period.</span>
            </div>
          ) : (
            <div className="dash-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ordersChartData}
                  margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashOrderBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#fbbf24" stopOpacity={0.75} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisTickColor, fontSize: 11.5 }}
                    dy={8}
                    minTickGap={16}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisTickColor, fontSize: 11.5 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(99, 102, 241, 0.06)", radius: 8 }}
                    content={
                      <CustomTooltip
                        formatter={(val) =>
                          `${Number(val || 0).toLocaleString("en-IN")} orders`
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey="totalOrders"
                    fill="url(#dashOrderBar)"
                    radius={[7, 7, 2, 2]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="dash-charts-row balanced">
        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Customer Growth</h2>
              <p className="dash-card-subtitle">
                Cumulative registered customers
              </p>
            </div>
            <span className="dash-card-badge">Last {days} days</span>
          </div>
          <div className="dash-card-metric">
            <span className="dash-card-metric-val">
              {latestUserGrowthCount.toLocaleString("en-IN")}
            </span>
            <span className="dash-card-metric-tag">total accounts</span>
          </div>
          {userChartData.length === 0 ? (
            <div className="dash-empty">
              <PeopleAltOutlinedIcon style={{ fontSize: 32, opacity: 0.4 }} />
              <span>No customer registrations captured in this period.</span>
            </div>
          ) : (
            <div className="dash-chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={userChartData}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashUserGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke={gridStroke}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisTickColor, fontSize: 11.5 }}
                    dy={8}
                    minTickGap={16}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisTickColor, fontSize: 11.5 }}
                  />
                  <Tooltip
                    content={
                      <CustomTooltip
                        formatter={(val) =>
                          `${Number(val || 0).toLocaleString("en-IN")} customers`
                        }
                      />
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="totalUsers"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#dashUserGrad)"
                    activeDot={{
                      r: 5,
                      strokeWidth: 2,
                      stroke: "#ffffff",
                      fill: "#10b981",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">Top Categories</h2>
              <p className="dash-card-subtitle">Share of units sold</p>
            </div>
          </div>
          {categoryPieData.length === 0 ? (
            <div className="dash-empty">
              <CategoryOutlinedIcon style={{ fontSize: 32, opacity: 0.4 }} />
              <span>No category sales captured yet.</span>
            </div>
          ) : (
            <div className="dash-donut-layout">
              <div className="dash-donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={4}
                      stroke={donutStroke}
                      strokeWidth={2}
                      cornerRadius={5}
                    >
                      {categoryPieData.map((entry, index) => (
                        <Cell
                          key={`slice-${entry.name}`}
                          fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [
                        `${Number(value || 0).toLocaleString("en-IN")} units`,
                        name,
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="dash-donut-center">
                  <span className="dash-donut-center-value">
                    {totalCategoryUnits.toLocaleString("en-IN")}
                  </span>
                  <span className="dash-donut-center-label">Units</span>
                </div>
              </div>

              <div className="dash-cat-legend">
                {categoryPieData.slice(0, 5).map((entry, index) => {
                  const pct = totalCategoryUnits
                    ? Math.round((entry.value / totalCategoryUnits) * 100)
                    : 0;
                  const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
                  return (
                    <div className="dash-cat-row" key={entry.name}>
                      <div className="dash-cat-item">
                        <div className="dash-cat-left">
                          <span
                            className="dash-cat-dot"
                            style={{ background: color }}
                          />
                          <span className="dash-cat-name">{entry.name}</span>
                        </div>
                        <span className="dash-cat-count">
                          {entry.value} · {pct}%
                        </span>
                      </div>
                      <div className="dash-cat-track">
                        <div
                          className="dash-cat-fill"
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modern Lists */}
      <div className="dash-lists-row">
        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">
                Latest Customers
                <span className="dash-count-pill">
                  {safeData.latestUsers.length}
                </span>
              </h2>
              <p className="dash-card-subtitle">Most recent signups</p>
            </div>
            <Link to="/userlist/0" className="dash-card-link">
              View all <ArrowForwardRoundedIcon style={{ fontSize: 15 }} />
            </Link>
          </div>
          {safeData.latestUsers.length === 0 ? (
            <div className="dash-empty">
              <span>No customers found yet.</span>
            </div>
          ) : (
            <div className="dash-list">
              {paginatedCustomers.map((item, index) => {
                const palette =
                  AVATAR_PALETTES[
                    ((safeCustomersPage - 1) * LIST_PAGE_SIZE + index) %
                      AVATAR_PALETTES.length
                  ];
                return (
                  <div
                    className="dash-list-item"
                    key={item._id || item.email || index}
                  >
                    <div className="dash-list-left">
                      <div
                        className="dash-avatar"
                        style={{
                          background: palette.bg,
                          color: palette.color,
                        }}
                      >
                        {getInitials(item.first_name, item.last_name)}
                      </div>
                      <div className="dash-list-info">
                        <div className="dash-list-title">
                          {`${item.first_name || ""} ${item.last_name || ""}`.trim() ||
                            "Unnamed User"}
                        </div>
                        <div className="dash-list-sub">
                          {item.email || "No email provided"}
                        </div>
                      </div>
                    </div>

                    <div className="dash-list-right">
                      <span className="dash-phone-chip">
                        <PhoneOutlinedIcon style={{ fontSize: 13 }} />
                        {item.mobile || "—"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {safeData.latestUsers.length > LIST_PAGE_SIZE && (
            <div className="dash-list-pagination">
              <span>
                {(safeCustomersPage - 1) * LIST_PAGE_SIZE + 1}–
                {Math.min(
                  safeCustomersPage * LIST_PAGE_SIZE,
                  safeData.latestUsers.length
                )}{" "}
                of {safeData.latestUsers.length}
              </span>
              <div className="dash-page-controls">
                <button
                  type="button"
                  className="dash-page-btn"
                  disabled={safeCustomersPage <= 1}
                  onClick={() => setCustomersPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous customers page"
                >
                  <ChevronLeftRoundedIcon style={{ fontSize: 18 }} />
                </button>
                <span className="dash-page-indicator">
                  {safeCustomersPage} / {customersTotalPages}
                </span>
                <button
                  type="button"
                  className="dash-page-btn"
                  disabled={safeCustomersPage >= customersTotalPages}
                  onClick={() =>
                    setCustomersPage((p) =>
                      Math.min(customersTotalPages, p + 1)
                    )
                  }
                  aria-label="Next customers page"
                >
                  <ChevronRightRoundedIcon style={{ fontSize: 18 }} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <div>
              <h2 className="dash-card-title">
                Latest Orders
                <span className="dash-count-pill">
                  {safeData.latestOrders.length}
                </span>
              </h2>
              <p className="dash-card-subtitle">Most recent transactions</p>
            </div>
            <Link to="/orderlist/0" className="dash-card-link">
              View all <ArrowForwardRoundedIcon style={{ fontSize: 15 }} />
            </Link>
          </div>
          {safeData.latestOrders.length === 0 ? (
            <div className="dash-empty">
              <span>No orders placed yet.</span>
            </div>
          ) : (
            <div className="dash-list">
              {paginatedOrders.map((item, index) => {
                const variant = getStatusVariant(item.order_status);
                return (
                  <div
                    className="dash-list-item"
                    key={item._id || item.orderid || index}
                  >
                    <div className="dash-list-left">
                      <div className="dash-order-icon-box">
                        <ReceiptLongOutlinedIcon style={{ fontSize: 19 }} />
                      </div>
                      <div className="dash-list-info">
                        <div className="dash-order-id">
                          {item.orderid || "—"}
                        </div>
                        <div className="dash-list-sub">
                          <span className={`dash-status ${variant}`}>
                            <span className="dash-status-dot" />
                            {item.order_status || "Unknown"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="dash-list-right">
                      <span className="dash-amount">
                        {formatCurrency(item.grand_total_amount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {safeData.latestOrders.length > LIST_PAGE_SIZE && (
            <div className="dash-list-pagination">
              <span>
                {(safeOrdersPage - 1) * LIST_PAGE_SIZE + 1}–
                {Math.min(
                  safeOrdersPage * LIST_PAGE_SIZE,
                  safeData.latestOrders.length
                )}{" "}
                of {safeData.latestOrders.length}
              </span>
              <div className="dash-page-controls">
                <button
                  type="button"
                  className="dash-page-btn"
                  disabled={safeOrdersPage <= 1}
                  onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous orders page"
                >
                  <ChevronLeftRoundedIcon style={{ fontSize: 18 }} />
                </button>
                <span className="dash-page-indicator">
                  {safeOrdersPage} / {ordersTotalPages}
                </span>
                <button
                  type="button"
                  className="dash-page-btn"
                  disabled={safeOrdersPage >= ordersTotalPages}
                  onClick={() =>
                    setOrdersPage((p) => Math.min(ordersTotalPages, p + 1))
                  }
                  aria-label="Next orders page"
                >
                  <ChevronRightRoundedIcon style={{ fontSize: 18 }} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
