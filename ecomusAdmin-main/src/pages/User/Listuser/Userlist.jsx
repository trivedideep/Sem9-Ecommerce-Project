import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import Table from "./Table";
import "../User.css";

const Userlist = () => {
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
    <div className="usr-page">
      <div className="usr-header">
        <div className="usr-title-group">
          <h1>Users</h1>
          <p className="usr-subtitle">
            Manage registered customers, admin roles, and account statuses.
          </p>
        </div>
      </div>

      {alertCode === 1 && (
        <div className="usr-alert" role="alert">
          <CheckCircleOutlineRoundedIcon style={{ fontSize: 19 }} />
          User added successfully.
        </div>
      )}
      {alertCode === 2 && (
        <div className="usr-alert" role="alert">
          <CheckCircleOutlineRoundedIcon style={{ fontSize: 19 }} />
          User updated successfully.
        </div>
      )}

      <Table />
    </div>
  );
};

export default Userlist;
