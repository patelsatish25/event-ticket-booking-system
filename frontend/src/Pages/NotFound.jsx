import { Link } from "react-router-dom";
import "./NotFound.css";

export default function NotFound() {
    return (
        <main className="not-found-page">
            <section className="not-found-card">
                <span className="not-found-badge">Error 404</span>
                <h1 className="not-found-code">404</h1>
                <h2 className="not-found-title">Oops! Page Not Found</h2>
                <p className="not-found-description">
                    The page you are looking for doesn&apos;t exist or has been moved.
                </p>
                <Link to="/" className="not-found-btn">
                    Go to Home
                </Link>
            </section>
        </main>
    );
}
