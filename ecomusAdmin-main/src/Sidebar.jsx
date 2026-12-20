import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleOutlineRoundedIcon from "@mui/icons-material/PeopleOutlineRounded";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PercentRoundedIcon from "@mui/icons-material/PercentRounded";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ViewCarouselOutlinedIcon from "@mui/icons-material/ViewCarouselOutlined";
import BrandingWatermarkOutlinedIcon from "@mui/icons-material/BrandingWatermarkOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { removeToken, sohstore } from "./Localstorage/Store";
import Header from "./components/Header";
import "./Layout.css";

const Sidebarmenu = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [webinfoOpen, setWebinfoOpen] = useState(false);

  const result = location.pathname.substring(
    0,
    location.pathname.lastIndexOf("/")
  );

  useEffect(() => {
    sohstore(!collapsed);
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
    if (
      location.pathname === "/webinfo" ||
      result === "/contactlist" ||
      result === "/viewcontactform"
    ) {
      setWebinfoOpen(true);
    }
  }, [location.pathname, result]);

  const handleLogout = () => {
    removeToken();
    navigate("/");
  };

  const toggleCollapse = () => {
    setCollapsed((prev) => !prev);
  };

  // Auth pages don't show the sidebar/header shell
  if (
    location.pathname === "/" ||
    location.pathname === "/resetpassword" ||
    location.pathname.startsWith("/forgetpassword/")
  ) {
    return (
      <div
        style={{
          background:
            location.pathname === "/resetpassword" ? "#ffffff" : "#f4f6fb",
          minHeight: "100vh",
        }}
      >
        {children}
      </div>
    );
  }

  const navGroups = [
    {
      label: "Overview",
      items: [
        {
          to: "/dashboard",
          label: "Dashboard",
          icon: <DashboardRoundedIcon style={{ fontSize: 20 }} />,
          active: location.pathname === "/dashboard",
        },
      ],
    },
    {
      label: "Management",
      items: [
        {
          to: "/userlist/0",
          label: "Users",
          icon: <PeopleOutlineRoundedIcon style={{ fontSize: 20 }} />,
          active:
            location.pathname === "/adduser" ||
            result === "/userlist" ||
            result === "/edituser",
        },
        {
          to: "/orderlist/0",
          label: "Orders",
          icon: <ReceiptLongOutlinedIcon style={{ fontSize: 20 }} />,
          active:
            location.pathname === "/addorder" ||
            result === "/orderlist" ||
            result === "/editorder",
        },
        {
          to: "/cartlist/0",
          label: "Carts",
          icon: <ShoppingCartOutlinedIcon style={{ fontSize: 20 }} />,
          active: result === "/cartlist",
        },
        {
          to: "/productlist/0",
          label: "Products",
          icon: <Inventory2OutlinedIcon style={{ fontSize: 20 }} />,
          active:
            location.pathname === "/addproduct" ||
            result === "/productlist" ||
            result === "/editproduct" ||
            result === "/addvariant" ||
            result === "/editvariant",
        },
        {
          to: "/categorylist/0",
          label: "Categories",
          icon: <CategoryOutlinedIcon style={{ fontSize: 20 }} />,
          active:
            location.pathname === "/addcategory" ||
            result === "/categorylist" ||
            result === "/editcategory",
        },
        {
          to: "/brandlist/0",
          label: "Brands",
          icon: <BrandingWatermarkOutlinedIcon style={{ fontSize: 20 }} />,
          active:
            location.pathname === "/addbrand" ||
            result === "/brandlist" ||
            result === "/editbrand",
        },
      ],
    },
    {
      label: "Storefront",
      items: [
        {
          to: "/bannerlist/0",
          label: "Banners",
          icon: <ViewCarouselOutlinedIcon style={{ fontSize: 20 }} />,
          active:
            location.pathname === "/addbanner" ||
            result === "/bannerlist" ||
            result === "/editbanner",
        },
        {
          to: "/taxes",
          label: "Taxes",
          icon: <PercentRoundedIcon style={{ fontSize: 20 }} />,
          active: location.pathname === "/taxes",
        },
      ],
    },
  ];

  const isWebinfoActive =
    location.pathname === "/webinfo" ||
    result === "/contactlist" ||
    result === "/viewcontactform";

  const renderNavLink = (item) => {
    const link = (
      <NavLink
        key={item.to}
        to={item.to}
        className={`adm-nav-item ${item.active ? "active" : ""}`}
      >
        <span className="adm-nav-icon">{item.icon}</span>
        {!collapsed && <span className="adm-nav-label">{item.label}</span>}
      </NavLink>
    );

    if (collapsed && !mobileOpen) {
      return (
        <Tippy key={item.to} content={item.label} placement="right">
          <div>{link}</div>
        </Tippy>
      );
    }

    return link;
  };

  return (
    <div className="adm-shell">
      <div
        className={`adm-backdrop ${mobileOpen ? "show" : ""}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={`adm-sidebar ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        {/* Brand */}
        <div className="adm-brand">
          <NavLink to="/dashboard" className="adm-brand-link">
            <div className="adm-brand-mark">E</div>
            {!collapsed && (
              <div className="adm-brand-text">
                <span className="adm-brand-name">Ecomus</span>
                <span className="adm-brand-tag">Admin Panel</span>
              </div>
            )}
          </NavLink>
        </div>

        {/* Navigation */}
        <nav className="adm-nav-scroll" aria-label="Sidebar navigation">
          {navGroups.map((group) => (
            <div className="adm-nav-group" key={group.label}>
              <div className="adm-nav-group-label">{group.label}</div>
              {group.items.map(renderNavLink)}
            </div>
          ))}

          <div className="adm-nav-group">
            <div className="adm-nav-group-label">Settings</div>

            {collapsed && !mobileOpen ? (
              <Tippy content="Web Info" placement="right">
                <div>
                  <NavLink
                    to="/webinfo"
                    className={`adm-nav-item ${isWebinfoActive ? "active" : ""}`}
                  >
                    <span className="adm-nav-icon">
                      <PublicOutlinedIcon style={{ fontSize: 20 }} />
                    </span>
                  </NavLink>
                </div>
              </Tippy>
            ) : (
              <>
                <button
                  type="button"
                  className={`adm-nav-item ${isWebinfoActive ? "active" : ""}`}
                  onClick={() => setWebinfoOpen((prev) => !prev)}
                >
                  <span className="adm-nav-icon">
                    <PublicOutlinedIcon style={{ fontSize: 20 }} />
                  </span>
                  <span className="adm-nav-label">Web Info</span>
                  <span
                    className={`adm-nav-chevron ${webinfoOpen ? "open" : ""}`}
                  >
                    <KeyboardArrowDownRoundedIcon style={{ fontSize: 18 }} />
                  </span>
                </button>

                {webinfoOpen && (
                  <div className="adm-submenu">
                    <NavLink
                      to="/webinfo"
                      className={`adm-subitem ${
                        location.pathname === "/webinfo" ? "active" : ""
                      }`}
                    >
                      Web Detail
                    </NavLink>
                    <NavLink
                      to="/contactlist/0"
                      className={`adm-subitem ${
                        result === "/contactlist" ||
                        result === "/viewcontactform"
                          ? "active"
                          : ""
                      }`}
                    >
                      Contact Us
                    </NavLink>
                  </div>
                )}
              </>
            )}
          </div>
        </nav>

        {/* Footer Logout */}
        <div className="adm-sidebar-footer">
          {collapsed && !mobileOpen ? (
            <Tippy content="Log Out" placement="right">
              <button
                type="button"
                className="adm-logout-btn"
                onClick={handleLogout}
                aria-label="Log Out"
              >
                <LogoutRoundedIcon style={{ fontSize: 20 }} />
              </button>
            </Tippy>
          ) : (
            <button
              type="button"
              className="adm-logout-btn"
              onClick={handleLogout}
            >
              <LogoutRoundedIcon style={{ fontSize: 20 }} />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </aside>

      <div className="adm-main">
        <Header
          onMobileMenuClick={() => setMobileOpen(true)}
          onToggleSidebar={toggleCollapse}
          sidebarCollapsed={collapsed}
        />
        <main className="adm-content">{children}</main>
      </div>
    </div>
  );
};

export default Sidebarmenu;
