import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import Table from "./Table";
import "../Order.css";

const Orderlist = () => {
  const [alertCode, setAlertCode] = useState(0);
  const { id } = useParams();

  useEffect(() => {
    setAlertCode(Number(id) || 0);
    const timer = setTimeout(() => {
      setAlertCode(0);
    }, 5000);
    return () => clearTimeout(timer);
  }, [id]);

  return (
    <div className="ord-page">
      <div className="ord-header">
        <div className="ord-title-group">
          <h1>Orders</h1>
          <p className="ord-subtitle">
            Track customer orders, update fulfillment statuses, and print tax
            invoices.
          </p>
        </div>
      </div>

      {alertCode === 1 && (
        <div className="ord-alert success" role="alert">
          <CheckCircleOutlineRoundedIcon style={{ fontSize: 19 }} />
          Order added successfully.
        </div>
      )}
      {alertCode === 2 && (
        <div className="ord-alert success" role="alert">
          <CheckCircleOutlineRoundedIcon style={{ fontSize: 19 }} />
          Order updated successfully.
        </div>
      )}

      <Table />
    </div>
  );
};

export default Orderlist;
