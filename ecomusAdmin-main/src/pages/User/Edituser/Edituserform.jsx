import React from "react";
import { Field, Form, Formik } from "formik";
import { useNavigate } from "react-router-dom";
import Loadercomp from "../../../components/Loadercomp";
import { Categoryvalidationedit } from "../Validation/Categoryvalidationedit";
import {
  useGetSingleUserQuery,
  usePatchUserMutation,
} from "../../../store/api/userapi";

const getInitials = (first = "", last = "") => {
  const a = String(first).trim().charAt(0);
  const b = String(last).trim().charAt(0);
  return `${a}${b}` || "U";
};

const Edituserform = ({ id }) => {
  const navigate = useNavigate();
  const { data, isLoading } = useGetSingleUserQuery(id);
  const [patchUser, { isLoading: isSaving }] = usePatchUserMutation();

  const handleSave = async (values) => {
    try {
      const formdata = new FormData();
      formdata.append("first_name", values.first_name);
      formdata.append("last_name", values.last_name);
      formdata.append("email", values.email);
      formdata.append("mobile", values.mobile);
      formdata.append("address", values.address);
      formdata.append("country", values.country);
      formdata.append("state", values.state);
      formdata.append("city", values.city);
      formdata.append("pincode", values.pincode);
      formdata.append("isAdmin", values.type);
      formdata.append("status", values.status);

      const response = await patchUser({ data: formdata, id });
      if (!response.error && response.data?.status === "successfully update") {
        navigate("/userlist/2");
      }
    } catch {
      // handled silently
    }
  };

  if (isLoading || !data?.data) {
    return (
      <div className="usr-form-card">
        <div className="usr-loading">
          <Loadercomp size={55} />
          <span>Loading user details...</span>
        </div>
      </div>
    );
  }

  const user = data.data;
  const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim() || "User";

  return (
    <div className="usr-form-card">
      <div className="usr-form-hero">
        <div className="usr-form-avatar">
          {getInitials(user.first_name, user.last_name)}
        </div>
        <div>
          <h2 className="usr-form-hero-name">{fullName}</h2>
          <p className="usr-form-hero-email">{user.email || "No email"}</p>
        </div>
      </div>

      <Formik
        initialValues={{
          first_name: user.first_name || "",
          last_name: user.last_name || "",
          email: user.email || "",
          mobile: user.mobile || "",
          address: user.address || "",
          country: user.country || "",
          state: user.state || "",
          city: user.city || "",
          pincode: user.pincode || "",
          status: user.status || "Active",
          type: user.isAdmin || "User",
        }}
        validationSchema={Categoryvalidationedit}
        onSubmit={handleSave}
      >
        {({ errors, touched, handleSubmit }) => (
          <Form autoComplete="off" onSubmit={handleSubmit}>
            <div className="usr-form-section">
              <div className="usr-form-section-title">Personal Information</div>
              <div className="usr-form-grid">
                <div className="usr-field">
                  <label htmlFor="first_name">
                    First Name <span>*</span>
                  </label>
                  <Field
                    id="first_name"
                    type="text"
                    name="first_name"
                    className="usr-input"
                    placeholder="First Name"
                  />
                  {errors.first_name && touched.first_name && (
                    <p className="usr-error">{errors.first_name}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="last_name">
                    Last Name <span>*</span>
                  </label>
                  <Field
                    id="last_name"
                    type="text"
                    name="last_name"
                    className="usr-input"
                    placeholder="Last Name"
                  />
                  {errors.last_name && touched.last_name && (
                    <p className="usr-error">{errors.last_name}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="email">
                    Email Address <span>*</span>
                  </label>
                  <Field
                    id="email"
                    type="email"
                    name="email"
                    className="usr-input"
                    placeholder="Email Address"
                  />
                  {errors.email && touched.email && (
                    <p className="usr-error">{errors.email}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="mobile">
                    Mobile Number <span>*</span>
                  </label>
                  <Field
                    id="mobile"
                    type="text"
                    name="mobile"
                    className="usr-input"
                    placeholder="Mobile Number"
                  />
                  {errors.mobile && touched.mobile && (
                    <p className="usr-error">{errors.mobile}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="usr-form-section">
              <div className="usr-form-section-title">Address Details</div>
              <div className="usr-form-grid">
                <div className="usr-field full">
                  <label htmlFor="address">
                    Address <span>*</span>
                  </label>
                  <Field
                    id="address"
                    type="text"
                    name="address"
                    className="usr-input"
                    placeholder="Street address"
                  />
                  {errors.address && touched.address && (
                    <p className="usr-error">{errors.address}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="city">
                    City <span>*</span>
                  </label>
                  <Field
                    id="city"
                    type="text"
                    name="city"
                    className="usr-input"
                    placeholder="City"
                  />
                  {errors.city && touched.city && (
                    <p className="usr-error">{errors.city}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="state">
                    State <span>*</span>
                  </label>
                  <Field
                    id="state"
                    type="text"
                    name="state"
                    className="usr-input"
                    placeholder="State"
                  />
                  {errors.state && touched.state && (
                    <p className="usr-error">{errors.state}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="country">
                    Country <span>*</span>
                  </label>
                  <Field
                    id="country"
                    type="text"
                    name="country"
                    className="usr-input"
                    placeholder="Country"
                  />
                  {errors.country && touched.country && (
                    <p className="usr-error">{errors.country}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="pincode">
                    Pincode <span>*</span>
                  </label>
                  <Field
                    id="pincode"
                    type="text"
                    name="pincode"
                    className="usr-input"
                    placeholder="Pincode"
                  />
                  {errors.pincode && touched.pincode && (
                    <p className="usr-error">{errors.pincode}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="usr-form-section">
              <div className="usr-form-section-title">Account Settings</div>
              <div className="usr-form-grid">
                <div className="usr-field">
                  <label htmlFor="status">
                    Account Status <span>*</span>
                  </label>
                  <Field as="select" id="status" name="status" className="usr-select">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </Field>
                  {errors.status && touched.status && (
                    <p className="usr-error">{errors.status}</p>
                  )}
                </div>

                <div className="usr-field">
                  <label htmlFor="type">
                    Role <span>*</span>
                  </label>
                  <Field as="select" id="type" name="type" className="usr-select">
                    <option value="Admin">Admin</option>
                    <option value="User">User</option>
                  </Field>
                  {errors.type && touched.type && (
                    <p className="usr-error">{errors.type}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="usr-form-actions">
              <button
                type="button"
                className="usr-btn-outline"
                onClick={() => navigate("/userlist/0")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="usr-btn-primary"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Edituserform;
