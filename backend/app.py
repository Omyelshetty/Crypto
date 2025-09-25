from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional
import os


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app)

    @app.route("/api/health")
    def health() -> tuple:
        return jsonify({"status": "ok"}), 200

    # Simple in-memory cache to avoid rate limits
    cache: Dict[str, Dict[str, Any]] = {
        "prices": {"data": None, "expires_at": datetime.min},
        "news": {"data": None, "expires_at": datetime.min},
        "sparkline": {},
    }

    def get_cached(key: str) -> Optional[Any]:
        entry = cache.get(key)
        if isinstance(entry, dict) and "expires_at" in entry:
            if datetime.utcnow() < entry["expires_at"]:
                return entry["data"]
        return None

    def set_cached(key: str, data: Any, ttl_seconds: int) -> None:
        cache[key] = {"data": data, "expires_at": datetime.utcnow() + timedelta(seconds=ttl_seconds)}

    @app.route("/api/prices")
    def prices() -> tuple:
        # Query params
        vs_currency = request.args.get("vs_currency", "usd")
        per_page = int(request.args.get("per_page", "10"))
        page = int(request.args.get("page", "1"))
        ids = request.args.get("ids")  # comma-separated

        cache_key = f"prices:{vs_currency}:{per_page}:{page}:{ids or 'all'}"
        cached = get_cached(cache_key)
        if cached is not None:
            return jsonify(cached), 200

        url = "https://api.coingecko.com/api/v3/coins/markets"
        params = {
            "vs_currency": vs_currency,
            "order": "market_cap_desc",
            "per_page": per_page,
            "page": page,
            "sparkline": "false",
            "price_change_percentage": "1h,24h,7d",
        }
        if ids:
            params["ids"] = ids

        try:
            resp = requests.get(url, params=params, timeout=15)
            resp.raise_for_status()
            data = resp.json()
            set_cached(cache_key, data, ttl_seconds=25)  # ~30s refresh window
            return jsonify(data), 200
        except requests.RequestException as e:
            return jsonify({"error": "Failed to fetch prices", "details": str(e)}), 502

    @app.route("/api/sparkline/<coin_id>")
    def sparkline(coin_id: str) -> tuple:
        days = request.args.get("days", "1")  # 1, 7, 30, 90, 180, 365, max
        vs_currency = request.args.get("vs_currency", "usd")

        cache_key = f"sparkline:{coin_id}:{days}:{vs_currency}"
        if cache_key in cache["sparkline"]:
            entry = cache["sparkline"][cache_key]
            if datetime.utcnow() < entry["expires_at"]:
                return jsonify(entry["data"]), 200

        url = f"https://api.coingecko.com/api/v3/coins/{coin_id}/market_chart"
        params = {"vs_currency": vs_currency, "days": days, "interval": "hourly"}
        try:
            resp = requests.get(url, params=params, timeout=15)
            resp.raise_for_status()
            data = resp.json()
            cache["sparkline"][cache_key] = {"data": data, "expires_at": datetime.utcnow() + timedelta(seconds=55)}
            return jsonify(data), 200
        except requests.RequestException as e:
            return jsonify({"error": "Failed to fetch sparkline", "details": str(e)}), 502

    @app.route("/api/news")
    def news() -> tuple:
        # CryptoCompare free news endpoint
        lang = request.args.get("lang", "EN")
        categories = request.args.get("categories", "Blockchain,Altcoin,Bitcoin,Ethereum,Market")
        exclude_categories = request.args.get("excludeCategories", "Sponsored")
        limit = int(request.args.get("limit", "20"))

        cache_key = f"news:{lang}:{categories}:{exclude_categories}:{limit}"
        cached = get_cached(cache_key)
        if cached is not None:
            return jsonify(cached), 200

        url = "https://min-api.cryptocompare.com/data/v2/news/"
        params = {
            "lang": lang,
            "categories": categories,
            "excludeCategories": exclude_categories,
            "lTs": 0,
        }
        headers = {}
        api_key = os.environ.get("CRYPTOCOMPARE_API_KEY")
        if api_key:
            headers["authorization"] = f"Apikey {api_key}"

        try:
            resp = requests.get(url, params=params, headers=headers, timeout=20)
            resp.raise_for_status()
            payload = resp.json()
            articles: List[Dict[str, Any]] = payload.get("Data", [])
            # Only take up to limit
            articles = articles[:limit]
            set_cached(cache_key, articles, ttl_seconds=55)  # ~1 min refresh
            return jsonify(articles), 200
        except requests.RequestException as e:
            return jsonify({"error": "Failed to fetch news", "details": str(e)}), 502

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    is_prod = os.environ.get("FLASK_ENV") == "production"
    app.run(host="0.0.0.0", port=port, debug=not is_prod)


