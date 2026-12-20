import React from "react";
import { NavLink, useParams } from "react-router-dom";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import Edituserform from "./Edituserform";
import "../User.css";

const Edituser = () => {
  const { id } = useParams();

  return (
    <div className="usr-page">
      <div className="usr-header">
        <div className="usr-title-group">
          <h1>Edit User</h1>
          <p className="usr-subtitle">
            Update user profile details, address, role, and account status.
          </p>
        </div>

        <NavLink to="/userlist/0" className="usr-btn-outline">
          <ArrowBackRoundedIcon style={{ fontSize: 17 }} />
          Back to Users
        </NavLink>
      </div>

      <Edituserform id={id} />
    </div>
  );
};

export default Edituser;
