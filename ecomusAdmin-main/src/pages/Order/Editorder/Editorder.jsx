import React, { useEffect, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import img from "../../../assets/Ecomus.svg";
import Loadercomp from "../../../components/Loadercomp";
import {
  useGetSingleOrderQuery,
  usePostOrderStatusMutation,
} from "../../../store/api/orderapi";
import { useGetWebinfoQuery } from "../../../store/api/webinfoapi";
import "../Order.css";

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

const formatCurrency = (val) =>
  `₹${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Editorder = () => {
  const { id } = useParams();
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { data: websiteinfo, isLoading: websiteLoading } = useGetWebinfoQuery();
  const {
    data: orderdetail,
    isLoading: orderLoading,
    refetch,
  } = useGetSingleOrderQuery(id);
  const [postOrderStatus, { isLoading: isSaving }] =
    usePostOrderStatusMutation();

  useEffect(() => {
    if (orderdetail?.data?.order_status) {
      setStatus(orderdetail.data.order_status);
    }
  }, [orderdetail]);

  const handleSaveStatus = async () => {
    if (!status) {
      setErrorMessage("Please select an order status before saving.");
      return;
    }
    if (orderdetail?.data?.order_status === "Delivered") {
      setErrorMessage("Delivered orders cannot be updated.");
      return;
    }
    if (orderdetail?.data?.order_status === status) {
      setErrorMessage("Order status is already set to this value.");
      return;
    }

    const response = await postOrderStatus({
      data: { order_status: status },
      id,
    });
    const statusText = response?.data?.status?.toLowerCase?.() || "";
    if (!response.error && statusText.includes("success")) {
      setSuccess("Order status updated successfully.");
      setErrorMessage("");
      refetch();
      setTimeout(() => setSuccess(""), 4000);
    } else {
      setErrorMessage("Failed to update order status. Please try again.");
    }
  };

  if (orderLoading || websiteLoading || !orderdetail?.data) {
    return (
      <div className="ord-page">
        <div className="ord-card">
          <div className="ord-loading">
            <Loadercomp size={55} />
            <span>Loading order invoice...</span>
          </div>
        </div>
      </div>
    );
  }

  const order = orderdetail.data;
  const site = websiteinfo?.data?.[0] || {};
  const items = Array.isArray(orderdetail.existingCartItem)
    ? orderdetail.existingCartItem
    : [];
  const isDelivered = order.order_status === "Delivered";
  const taxAmount = Number(order.tax_amount || 0);
  const rawTaxPercent = order.tax_percentage ?? order.tax_rate;
  const taxDisplayPercent = taxAmount > 0 ? Number(rawTaxPercent) || 18 : null;
  const subTotal = Number(order.sub_total_amount || 0);
  const shippingCharges = Number(order.shipping_charges || 0);
  const grandTotal = subTotal + shippingCharges + (taxAmount > 0 ? taxAmount : 0);

  const orderDateFormatted = order.order_date
    ? new Date(order.order_date.split("Time")[0]).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

  return (
    <div className="ord-page">
      {/* Header */}
      <div className="ord-header ord-no-print">
        <div className="ord-title-group">
          <h1>Order {order.orderid}</h1>
          <p className="ord-subtitle">
            View shipping details, update fulfillment status, or print invoice.
          </p>
        </div>

        <NavLink to="/orderlist/0" className="ord-btn-outline">
          <ArrowBackRoundedIcon style={{ fontSize: 17 }} />
          Back to Orders
        </NavLink>
      </div>

      {/* Action Bar */}
      <div className="ord-detail-bar ord-no-print">
        <div className="ord-status-control">
          <select
            className="ord-select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setErrorMessage("");
            }}
            disabled={isDelivered}
          >
            <option value="Pending">Pending</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
          </select>

          <button
            type="button"
            className="ord-btn-primary"
            onClick={handleSaveStatus}
            disabled={isDelivered || isSaving}
          >
            <SaveOutlinedIcon style={{ fontSize: 17 }} />
            {isSaving ? "Saving..." : "Update Status"}
          </button>
        </div>

        <button
          type="button"
          className="ord-btn-outline"
          onClick={() => window.print()}
        >
          <PrintOutlinedIcon style={{ fontSize: 18 }} />
          Print Invoice
        </button>
      </div>

      {success && (
        <div className="ord-alert success ord-no-print" role="alert">
          <CheckCircleOutlineRoundedIcon style={{ fontSize: 19 }} />
          {success}
        </div>
      )}
      {errorMessage && (
        <div className="ord-alert warning ord-no-print" role="alert">
          <ErrorOutlineRoundedIcon style={{ fontSize: 19 }} />
          {errorMessage}
        </div>
      )}

      {/* Invoice Card */}
      <div className="ord-invoice-card">
        <div className="ord-inv-top">
          <div>
            <span className="ord-inv-badge">Tax Invoice</span>
            <h2 className="ord-inv-company">
              {site.website_name || "Ecomus Store"}
            </h2>
            <p className="ord-inv-meta">
              Rz-453T-block Dharampura New Delhi - 110043
              <br />
              Phone: +91 {site.mobile_no || "—"} · Email: {site.email || "—"}
              <br />
              GSTIN: 393idkei39ei39993
            </p>
          </div>

          <div className="ord-inv-right">
            <img src={img} alt="Company Logo" className="ord-inv-logo" />
            <div className="ord-inv-no">#{order.orderid}</div>
            <span className="ord-date">{orderDateFormatted}</span>
            <span className={`ord-status ${getStatusVariant(order.order_status)}`}>
              <span className="ord-status-dot" />
              {order.order_status}
            </span>
          </div>
        </div>

        <div className="ord-inv-info-grid">
          <div className="ord-inv-box">
            <div className="ord-inv-box-title">Shipping Address</div>
            <p>
              <strong>
                {order.shipping_first_name} {order.shipping_last_name}
              </strong>
              <br />
              {order.shipping_address1}
              {order.shipping_address2 ? `, ${order.shipping_address2}` : ""}
              <br />
              {order.shipping_city}, {order.shipping_state},{" "}
              {order.shipping_country} - {order.shipping_pincode}
            </p>
          </div>

          <div className="ord-inv-box">
            <div className="ord-inv-box-title">Contact & Payment</div>
            <p>
              <strong>Phone:</strong> {order.shipping_mobile || "—"}
              <br />
              <strong>Email:</strong> {order.shipping_email || "—"}
              <br />
              <strong>Payment Method:</strong>{" "}
              <span style={{ textTransform: "uppercase" }}>
                {order.payment_method || "—"}
              </span>
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="ord-table-wrap">
          <table className="ord-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Description</th>
                <th>HSN/SAC</th>
                <th className="right">Qty</th>
                <th className="right">Unit Price</th>
                <th className="right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const unitPrice = Number(
                  item.product_id == null
                    ? item.product_variant_id?.selling_price
                    : item.product_id?.selling_price
                );
                const qty = Number(item.product_qty || 0);
                return (
                  <tr key={item._id || idx}>
                    <td>{idx + 1}</td>
                    <td>
                      <span className="ord-name">{item.product_name}</span>
                    </td>
                    <td>
                      <span className="ord-method-pill">HSN</span>
                    </td>
                    <td className="right">{qty}</td>
                    <td className="right">{formatCurrency(unitPrice)}</td>
                    <td className="right">
                      <span className="ord-amount">
                        {formatCurrency(unitPrice * qty)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals Breakdown */}
        <div className="ord-inv-totals">
          <div className="ord-total-row">
            <span>Sub Total</span>
            <span>{formatCurrency(subTotal)}</span>
          </div>
          {taxAmount > 0 && (
            <div className="ord-total-row">
              <span>GST{taxDisplayPercent ? ` (${taxDisplayPercent}%)` : ""}</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
          )}
          <div className="ord-total-row">
            <span>Shipping Charges</span>
            <span>{formatCurrency(shippingCharges)}</span>
          </div>
          <div className="ord-total-row grand">
            <span>Grand Total</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editorder;
