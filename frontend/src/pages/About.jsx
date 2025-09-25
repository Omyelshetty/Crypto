function About() {
    return (
        <div className="prose dark:prose-invert max-w-none">
            <h1>About</h1>
            <p>
                CryptoBoard is a minimal, real-time dashboard for live cryptocurrency prices and market news.
                Prices are fetched from the CoinGecko API and news from the CryptoCompare API, via a lightweight Flask backend.
            </p>
            <h2>APIs</h2>
            <ul>
                <li>CoinGecko: live prices, market caps, and change percentages.</li>
                <li>CryptoCompare: curated crypto market news headlines and summaries.</li>
            </ul>
            <p>
                Data auto-refresh: prices every 30 seconds; news every 1 minute. No accounts, no cookies.
            </p>
        </div>
    )
}

export default About


