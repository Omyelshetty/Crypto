import { Link, NavLink } from 'react-router-dom'
import { useEffect, useState } from 'react'

function Navbar() {
    const [isDark, setIsDark] = useState(() => {
        return localStorage.getItem('theme') === 'dark' ||
            (localStorage.getItem('theme') == null && window.matchMedia('(prefers-color-scheme: dark)').matches)
    })

    useEffect(() => {
        const root = document.documentElement
        if (isDark) {
            root.classList.add('dark')
            localStorage.setItem('theme', 'dark')
        } else {
            root.classList.remove('dark')
            localStorage.setItem('theme', 'light')
        }
    }, [isDark])

    return (
        <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-black/40 border-b border-gray-200 dark:border-gray-800">
            <div className="container mx-auto px-4">
                <div className="flex h-14 items-center justify-between">
                    <Link to="/" className="font-semibold text-lg bg-gradient-to-r from-brand-500 to-emerald-400 bg-clip-text text-transparent">
                        CryptoBoard
                    </Link>
                    <nav className="flex items-center gap-6">
                        <NavLink to="/" end className={({ isActive }) => `text-sm ${isActive ? 'text-brand-600 dark:text-emerald-300' : 'text-gray-600 dark:text-gray-300 hover:text-brand-600'}`}>
                            Home
                        </NavLink>
                        <NavLink to="/news" className={({ isActive }) => `text-sm ${isActive ? 'text-brand-600 dark:text-emerald-300' : 'text-gray-600 dark:text-gray-300 hover:text-brand-600'}`}>
                            News
                        </NavLink>
                        <NavLink to="/about" className={({ isActive }) => `text-sm ${isActive ? 'text-brand-600 dark:text-emerald-300' : 'text-gray-600 dark:text-gray-300 hover:text-brand-600'}`}>
                            About
                        </NavLink>
                        <button onClick={() => setIsDark(v => !v)} className="rounded-md border border-gray-300 dark:border-gray-700 px-3 py-1 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                            {isDark ? 'Light' : 'Dark'}
                        </button>
                    </nav>
                </div>
            </div>
            <div className="h-1 bg-gradient-to-r from-brand-500 via-fuchsia-500 to-emerald-400" />
        </header>
    )
}

export default Navbar


