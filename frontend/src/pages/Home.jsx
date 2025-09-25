import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

function formatCurrency(value, currency = 'USD') {
    try {
        return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value)
    } catch {
        return `$${value?.toLocaleString?.() ?? value}`
    }
}

function useInterval(callback, delayMs) {
    useEffect(() => {
        if (delayMs == null) return
        const id = setInterval(callback, delayMs)
        return () => clearInterval(id)
    }, [callback, delayMs])
}

function Home() {
    const [coins, setCoins] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedId, setSelectedId] = useState('bitcoin')
    const [sparkline, setSparkline] = useState([])

    const fetchPrices = async () => {
        try {
            setError('')
            const { data } = await axios.get(`${API_BASE}/api/prices`, { params: { per_page: 10, page: 1, vs_currency: 'usd' } })
            setCoins(data)
            setLoading(false)
        } catch (e) {
            setError('Failed to load prices')
            setLoading(false)
        }
    }

    const fetchSparkline = async (coinId) => {
        try {
            const { data } = await axios.get(`${API_BASE}/api/sparkline/${coinId}`, { params: { days: 1, vs_currency: 'usd' } })
            const points = (data?.prices ?? []).map(([ts, price]) => ({ ts, price }))
            setSparkline(points)
        } catch (e) {
            // ignore
        }
    }

    useEffect(() => {
        fetchPrices()
    }, [])

    useEffect(() => {
        fetchSparkline(selectedId)
    }, [selectedId])

    useInterval(fetchPrices, 30_000)

    const selectedCoin = useMemo(() => coins.find(c => c.id === selectedId) || coins[0], [coins, selectedId])

    return (
        <div className="space-y-8">
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {['bitcoin', 'ethereum'].map((cid) => {
                    const c = coins.find(x => x.id === cid)
                    return (
                        <div key={cid} className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <img src={c?.image} alt="" className="h-6 w-6" />
                                    <div className="font-medium">{c?.name || cid}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-semibold">{c ? formatCurrency(c.current_price) : '—'}</div>
                                    <div className={`${(c?.price_change_percentage_24h ?? 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'} text-sm`}>
                                        {(c?.price_change_percentage_24h ?? 0).toFixed(2)}%
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </section>

            <section className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                    <h2 className="font-semibold">Top 10 Cryptocurrencies</h2>
                    <select className="bg-transparent border border-gray-300 dark:border-gray-700 rounded px-2 py-1 text-sm" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                        {coins.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-900/40">
                            <tr className="text-left">
                                <th className="px-4 py-2">Coin</th>
                                <th className="px-4 py-2">Price</th>
                                <th className="px-4 py-2">1h</th>
                                <th className="px-4 py-2">24h</th>
                                <th className="px-4 py-2">7d</th>
                                <th className="px-4 py-2">Market Cap</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr><td className="px-4 py-6" colSpan={6}>Loading...</td></tr>
                            )}
                            {error && !loading && (
                                <tr><td className="px-4 py-6 text-rose-500" colSpan={6}>{error}</td></tr>
                            )}
                            {!loading && !error && coins.map(c => (
                                <tr key={c.id} className="border-t border-gray-100 dark:border-gray-800">
                                    <td className="px-4 py-2 flex items-center gap-2">
                                        <img src={c.image} alt="" className="h-5 w-5" />
                                        <span className="font-medium">{c.name}</span>
                                        <span className="text-xs text-gray-500">{c.symbol.toUpperCase()}</span>
                                    </td>
                                    <td className="px-4 py-2">{formatCurrency(c.current_price)}</td>
                                    <td className={`px-4 py-2 ${(c.price_change_percentage_1h_in_currency ?? 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{(c.price_change_percentage_1h_in_currency ?? 0).toFixed(2)}%</td>
                                    <td className={`px-4 py-2 ${(c.price_change_percentage_24h_in_currency ?? 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{(c.price_change_percentage_24h_in_currency ?? 0).toFixed(2)}%</td>
                                    <td className={`px-4 py-2 ${(c.price_change_percentage_7d_in_currency ?? 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{(c.price_change_percentage_7d_in_currency ?? 0).toFixed(2)}%</td>
                                    <td className="px-4 py-2">{formatCurrency(c.market_cap)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
                <h2 className="font-semibold mb-4">{selectedCoin?.name || 'Selected'} Price (24h)</h2>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={sparkline} margin={{ left: 8, right: 8 }}>
                            <XAxis dataKey="ts" tickFormatter={(ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} hide />
                            <YAxis domain={['auto', 'auto']} hide />
                            <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={(ts) => new Date(ts).toLocaleString()} />
                            <Line type="monotone" dataKey="price" stroke="#10b981" dot={false} strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </div>
    )
}

export default Home


