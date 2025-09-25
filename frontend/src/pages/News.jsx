import { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

function useInterval(callback, delayMs) {
    useEffect(() => {
        if (delayMs == null) return
        const id = setInterval(callback, delayMs)
        return () => clearInterval(id)
    }, [callback, delayMs])
}

function News() {
    const [articles, setArticles] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchNews = async () => {
        try {
            setError('')
            const { data } = await axios.get(`${API_BASE}/api/news`, { params: { limit: 30 } })
            setArticles(data)
            setLoading(false)
        } catch (e) {
            setError('Failed to load news')
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchNews()
    }, [])

    useInterval(fetchNews, 60_000)

    return (
        <div className="space-y-4">
            <h1 className="text-xl font-semibold">Latest Crypto News</h1>
            {loading && <div>Loading...</div>}
            {error && <div className="text-rose-500">{error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {articles.map((a) => (
                    <a key={a.id} href={a.url} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow">
                        {a.imageurl && (
                            <img src={a.imageurl} alt="" className="w-full h-40 object-cover" />
                        )}
                        <div className="p-4">
                            <div className="text-sm text-gray-500 mb-1">{a.source_info?.name}</div>
                            <div className="font-medium mb-2 line-clamp-2">{a.title}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">{a.body}</div>
                        </div>
                    </a>
                ))}
            </div>
        </div>
    )
}

export default News


