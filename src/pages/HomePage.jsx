import { Link } from 'react-router-dom'

export function HomePage() {
    return (
        <section className="home-page">

            <img
                className="home-logo"
                src="/img/trelloading.webp"
                alt="Trelloading"
            />
            <h1>Trelloading<span>.</span></h1>

            <h2>Loading your next great project</h2>

            <div className="loading-bar">
                <div className="loading-progress"></div>
            </div>

            <Link className="get-started-btn" to="/board">
                Get started
            </Link>

        </section>
    )
}