import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

const Breadcupdash = ({ name = "Dashboard" }) => {
  const [selected, setSelected] = useState("userlist/0");
  const navigate = useNavigate();

  return (
    <div className="dash-header">
      <div className="dash-title-group">
        <h1>{name}</h1>
        <p className="dash-subtitle">
          Overview of your store performance, sales, and recent activity.
        </p>
      </div>

      <div className="dash-header-actions">
        <select
          name="filter"
          id="filter"
          className="form-select dash-select"
          aria-label="Quick navigate"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          <option value="userlist/0">Customers</option>
          <option value="orderlist/0">Orders</option>
          <option value="cartlist/0">Carts</option>
          <option value="productlist/0">Products</option>
        </select>

        <button
          type="button"
          className="dash-btn-primary"
          onClick={() => navigate(`/${selected}`)}
        >
          Go to Section
          <ArrowForwardRoundedIcon style={{ fontSize: 16 }} />
        </button>
      </div>
    </div>
  );
};

export default Breadcupdash;
