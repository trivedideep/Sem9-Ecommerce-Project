import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL, getAuthToken } from "../../config";

/**
 * Attach the JWT (when present) to every outgoing request.
 * Shared by all API slices so auth handling lives in exactly one place.
 */
export const attachAuthHeaders = (headers) => {
  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return headers;
};

/**
 * Build a baseQuery rooted at the API with auth attached.
 * @param {string} [path] - optional sub-path, e.g. "product", "user", "address".
 * @example baseQuery()            -> http://localhost:8000/api/
 * @example baseQuery("product")   -> http://localhost:8000/api/product
 */
export const createBaseQuery = (path = "") =>
  fetchBaseQuery({
    baseUrl: path ? `${API_BASE_URL}${path.replace(/^\/+|\/+$/g, "")}` : API_BASE_URL,
    prepareHeaders: attachAuthHeaders,
  });
