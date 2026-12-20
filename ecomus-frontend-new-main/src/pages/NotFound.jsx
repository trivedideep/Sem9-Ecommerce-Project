import { Link } from "react-router-dom";
import Header from "../components/Header/Header";
import Footer from "../components/Footer";

/**
 * Catch-all 404 page for unmatched routes.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <div
        className="container text-center"
        style={{ padding: "80px 20px", minHeight: "50vh" }}
      >
        <h1 style={{ fontSize: "72px", fontWeight: 700, marginBottom: 0 }}>404</h1>
        <p style={{ fontSize: "18px", marginBottom: "24px" }}>
          Sorry, the page you are looking for does not exist.
        </p>
        <Link
          to="/"
          className="btn btn-dark"
          style={{ padding: "10px 28px", borderRadius: "4px" }}
        >
          Go back home
        </Link>
      </div>
      <Footer />
    </>
  );
}
