import React, { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import MenuOpenRoundedIcon from "@mui/icons-material/MenuOpenRounded";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { useTheme } from "../context/ThemeContext";
import { gettoken, removeToken } from "../Localstorage/Store";
import { useContactlistlatestQuery } from "../store/api/webinfoapi";
import { useGetUserInfoQuery } from "../store/api/userapi";
import { useLazyGetOutOfStockProductsQuery } from "../store/api/productapi";

const PAGE_TITLES = [
  { match: (p) => p === "/dashboard", crumb: "Overview", title: "Dashboard" },
  { match: (p) => p.startsWith("/userlist") || p.startsWith("/edituser"), crumb: "Management", title: "Users" },
  { match: (p) => p.startsWith("/orderlist") || p.startsWith("/editorder"), crumb: "Management", title: "Orders" },
  { match: (p) => p.startsWith("/cartlist"), crumb: "Management", title: "Carts" },
  { match: (p) => p.startsWith("/productlist") || p.startsWith("/addproduct") || p.startsWith("/editproduct"), crumb: "Management", title: "Products" },
  { match: (p) => p.startsWith("/addvariant") || p.startsWith("/editvariant"), crumb: "Products", title: "Variants" },
  { match: (p) => p.startsWith("/categorylist") || p.startsWith("/addcategory") || p.startsWith("/editcategory"), crumb: "Management", title: "Categories" },
  { match: (p) => p.startsWith("/brandlist") || p.startsWith("/addbrand") || p.startsWith("/editbrand"), crumb: "Management", title: "Brands" },
  { match: (p) => p.startsWith("/attributelist") || p.startsWith("/addattribute") || p.startsWith("/editattribute"), crumb: "Management", title: "Attributes" },
  { match: (p) => p.startsWith("/bannerlist") || p.startsWith("/addbanner") || p.startsWith("/editbanner"), crumb: "Storefront", title: "Banners" },
  { match: (p) => p.startsWith("/taxes"), crumb: "Storefront", title: "Tax Manager" },
  { match: (p) => p.startsWith("/webinfo"), crumb: "Settings", title: "Web Detail" },
  { match: (p) => p.startsWith("/contactlist") || p.startsWith("/viewcontactform"), crumb: "Settings", title: "Contact Requests" },
  { match: (p) => p.startsWith("/profiledetail") || p.startsWith("/editprofile") || p.startsWith("/addprofile"), crumb: "Account", title: "Profile" },
];

const getInitials = (first = "", last = "") => {
  const a = String(first).trim().charAt(0);
  const b = String(last).trim().charAt(0);
  return `${a}${b}` || "A";
};

const Header = ({ onMobileMenuClick, onToggleSidebar, sidebarCollapsed }) => {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState(null); // "messages" | "alerts" | "profile" | null
  const headerRef = useRef(null);

  const apiBaseUrl =
    process.env.REACT_APP_API_URL || "http://localhost:8000/api/";
  const imageBaseUrl = useMemo(() => {
    const fallback = "http://localhost:8000/uploads/images/";
    if (!apiBaseUrl) return fallback;
    if (apiBaseUrl.includes("/api")) {
      return apiBaseUrl.replace(/\/api\/?$/, "/uploads/images/");
    }
    try {
      return `${new URL(apiBaseUrl).origin}/uploads/images/`;
    } catch {
      return fallback;
    }
  }, [apiBaseUrl]);

  let usertoken = null;
  try {
    usertoken = gettoken() ?? null;
  } catch {
    usertoken = null;
  }

  const { data: userData, isLoading } = useContactlistlatestQuery();
  const { data: userinfo } = useGetUserInfoQuery(undefined, {
    skip: !usertoken,
  });

  const [
    fetchOutOfStockProducts,
    { data: outOfStockResponse, isFetching: outOfStockLoading },
  ] = useLazyGetOutOfStockProductsQuery();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname]);

  const notificationList = Array.isArray(userData?.data) ? userData.data : [];
  const notificationCount = notificationList.length;
  const notificationCountLabel =
    notificationCount > 99 ? "99+" : notificationCount;

  const outOfStockProducts = useMemo(() => {
    const rawList = Array.isArray(outOfStockResponse?.data)
      ? outOfStockResponse.data
      : [];
    const seen = new Set();

    return rawList.reduce((acc, item) => {
      const key =
        item?._id ||
        item?.id ||
        item?.product_id ||
        item?.productId ||
        item?.product_name;
      if (!key || seen.has(key)) return acc;
      seen.add(key);

      const imageName = item?.product_image1;
      let imageUrl = null;
      if (typeof imageName === "string" && imageName.trim().length > 0) {
        imageUrl = /^https?:/i.test(imageName)
          ? imageName
          : `${imageBaseUrl}${imageName}`;
      }

      acc.push({ ...item, imageUrl });
      return acc;
    }, []);
  }, [outOfStockResponse, imageBaseUrl]);

  const outOfStockCount = outOfStockProducts.length;
  const outOfStockCountLabel = outOfStockCount > 99 ? "99+" : outOfStockCount;

  const pageMeta =
    PAGE_TITLES.find((item) => item.match(location.pathname)) || {
      crumb: "Admin",
      title: "Ecomus",
    };

  const fullName = `${userinfo?.data?.first_name || "Admin"} ${
    userinfo?.data?.last_name || ""
  }`.trim();
  const email = userinfo?.data?.email || "Administrator";
  const initials = getInitials(
    userinfo?.data?.first_name || "A",
    userinfo?.data?.last_name || ""
  );

  const handleToggleAlerts = () => {
    const next = openMenu === "alerts" ? null : "alerts";
    setOpenMenu(next);
    if (next === "alerts") {
      fetchOutOfStockProducts();
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate("/");
  };

  if (!usertoken) return null;

  return (
    <header className="adm-header" ref={headerRef}>
      <div className="adm-header-left">
        <button
          type="button"
          className="adm-sidebar-toggle"
          onClick={onToggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <MenuRoundedIcon style={{ fontSize: 20 }} />
          ) : (
            <MenuOpenRoundedIcon style={{ fontSize: 20 }} />
          )}
        </button>

        <button
          type="button"
          className="adm-mobile-toggle"
          onClick={onMobileMenuClick}
          aria-label="Open menu"
        >
          <MenuRoundedIcon style={{ fontSize: 20 }} />
        </button>

        <div className="adm-page-meta">
          <span className="adm-page-crumb">{pageMeta.crumb}</span>
          <span className="adm-page-title">{pageMeta.title}</span>
        </div>
      </div>

      <div className="adm-header-right">
        {/* Theme Toggle */}
        <button
          type="button"
          className="adm-icon-btn"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? (
            <LightModeOutlinedIcon style={{ fontSize: 20 }} />
          ) : (
            <DarkModeOutlinedIcon style={{ fontSize: 20 }} />
          )}
        </button>

        {/* Contact Messages */}
        <div className="adm-icon-wrap">
          <button
            type="button"
            className={`adm-icon-btn ${openMenu === "messages" ? "open" : ""}`}
            onClick={() =>
              setOpenMenu((prev) => (prev === "messages" ? null : "messages"))
            }
            aria-label="Messages"
          >
            <MailOutlineRoundedIcon style={{ fontSize: 20 }} />
            {notificationCount > 0 && (
              <span className="adm-badge">{notificationCountLabel}</span>
            )}
          </button>

          {openMenu === "messages" && (
            <div className="adm-dropdown">
              <div className="adm-dropdown-header">
                <h6 className="adm-dropdown-title">Messages</h6>
                <span className="adm-dropdown-pill">
                  {notificationCount} new
                </span>
              </div>
              <div className="adm-dropdown-body">
                {!isLoading && notificationList.length > 0 ? (
                  notificationList.map((item, index) => (
                    <div
                      className="adm-noti-item"
                      key={item._id || `${item.firstname}-${index}`}
                    >
                      <div className="adm-noti-avatar">
                        {getInitials(item.firstname, item.lastname)}
                      </div>
                      <div className="adm-noti-content">
                        <p className="adm-noti-title">
                          {item.firstname} {item.lastname}
                        </p>
                        <p className="adm-noti-desc">
                          {item.Message && item.Message.length > 55
                            ? `${item.Message.substring(0, 55)}...`
                            : item.Message}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="adm-noti-empty">No recent messages.</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Out-of-Stock Alerts */}
        <div className="adm-icon-wrap">
          <button
            type="button"
            className={`adm-icon-btn ${openMenu === "alerts" ? "open" : ""}`}
            onClick={handleToggleAlerts}
            aria-label="Stock alerts"
          >
            <NotificationsNoneRoundedIcon style={{ fontSize: 21 }} />
            {outOfStockCount > 0 && (
              <span className="adm-badge">{outOfStockCountLabel}</span>
            )}
          </button>

          {openMenu === "alerts" && (
            <div className="adm-dropdown">
              <div className="adm-dropdown-header">
                <h6 className="adm-dropdown-title">Stock Alerts</h6>
                <span className="adm-dropdown-pill">
                  {outOfStockCount} items
                </span>
              </div>
              <div className="adm-dropdown-body">
                {outOfStockLoading ? (
                  <div className="adm-noti-empty">Loading alerts...</div>
                ) : outOfStockProducts.length > 0 ? (
                  outOfStockProducts.map((item, index) => (
                    <div
                      className="adm-noti-item"
                      key={
                        item?._id ||
                        item?.id ||
                        item?.product_id ||
                        `${item?.product_name || "product"}-${index}`
                      }
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item?.product_name || "Product"}
                          className="adm-noti-img"
                        />
                      ) : (
                        <div className="adm-noti-avatar">P</div>
                      )}
                      <div className="adm-noti-content">
                        <p className="adm-noti-title">
                          {item?.product_name || "Unknown product"}
                        </p>
                        <p className="adm-noti-desc">Product out of stock</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="adm-noti-empty">
                    All products are in stock.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="adm-divider" />

        {/* Profile Menu */}
        <div className="adm-icon-wrap">
          <button
            type="button"
            className={`adm-profile-btn ${openMenu === "profile" ? "open" : ""}`}
            onClick={() =>
              setOpenMenu((prev) => (prev === "profile" ? null : "profile"))
            }
          >
            <div className="adm-profile-avatar">{initials}</div>
            <div className="adm-profile-info">
              <span className="adm-profile-name">{fullName}</span>
              <span className="adm-profile-role">Admin</span>
            </div>
            <span className="adm-profile-caret">
              <KeyboardArrowDownRoundedIcon style={{ fontSize: 18 }} />
            </span>
          </button>

          {openMenu === "profile" && (
            <div className="adm-dropdown profile">
              <div className="adm-profile-head">
                <div className="adm-profile-avatar">{initials}</div>
                <div className="adm-profile-head-meta">
                  <div className="adm-profile-head-name">{fullName}</div>
                  <div className="adm-profile-head-email">{email}</div>
                </div>
              </div>
              <div className="adm-menu-list">
                <NavLink to="/profiledetail" className="adm-menu-item">
                  <PersonOutlineRoundedIcon style={{ fontSize: 18 }} />
                  View Profile
                </NavLink>
                <NavLink to="/accountpassword" className="adm-menu-item">
                  <SettingsOutlinedIcon style={{ fontSize: 18 }} />
                  Account Settings
                </NavLink>
                <NavLink to="/logactivity" className="adm-menu-item">
                  <HistoryRoundedIcon style={{ fontSize: 18 }} />
                  Login Activity
                </NavLink>
                <button
                  type="button"
                  className="adm-menu-item danger"
                  onClick={handleLogout}
                >
                  <LogoutRoundedIcon style={{ fontSize: 18 }} />
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
