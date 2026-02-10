'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sun,
    Moon,
    Search,
    Menu,
    X,
    ChevronDown,
    Sparkles,
    Code2,
    Cloud,
    Shield,
    Database,
    Smartphone,
    Bot,
    Rocket,
    TrendingUp,
} from 'lucide-react';

const categories = [
    { name: 'AI & ML', slug: 'ai-ml', icon: Bot, color: 'text-purple-500' },
    { name: 'Web Dev', slug: 'web-development', icon: Code2, color: 'text-blue-500' },
    { name: 'Cloud', slug: 'cloud-computing', icon: Cloud, color: 'text-cyan-500' },
    { name: 'Security', slug: 'cybersecurity', icon: Shield, color: 'text-red-500' },
    { name: 'Data Science', slug: 'data-science', icon: Database, color: 'text-green-500' },
    { name: 'Mobile', slug: 'app-development', icon: Smartphone, color: 'text-orange-500' },
    { name: 'Startups', slug: 'startups', icon: Rocket, color: 'text-pink-500' },
    { name: 'Hot Topics', slug: 'hot-topics', icon: TrendingUp, color: 'text-amber-500' },
];

export default function Header() {
    const [mounted, setMounted] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        setMounted(true);

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!mounted) return null;

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${isScrolled
                        ? 'py-2 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 shadow-lg shadow-black/5'
                        : 'py-4 bg-transparent'
                    }`}
            >
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="flex items-center justify-between gap-4">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="relative w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/25 group-hover:shadow-brand-500/40 transition-shadow">
                                <Sparkles className="w-5 h-5 text-white" />
                                <div className="absolute inset-0 rounded-xl bg-gradient-brand opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xl font-display font-bold gradient-text">
                                    Lernox
                                </span>
                                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-1 tracking-wider">
                                    TECH BLOG
                                </span>
                            </div>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden lg:flex items-center gap-1">
                            <Link href="/" className="btn-ghost">
                                Home
                            </Link>

                            {/* Categories Dropdown */}
                            <div className="relative group">
                                <button className="btn-ghost flex items-center gap-1">
                                    Categories
                                    <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180" />
                                </button>

                                <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                    <div className="glass-card p-4 min-w-[320px] grid grid-cols-2 gap-2">
                                        {categories.map((category) => (
                                            <Link
                                                key={category.slug}
                                                href={`/category/${category.slug}`}
                                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors group/item"
                                            >
                                                <category.icon
                                                    className={`w-5 h-5 ${category.color} group-hover/item:scale-110 transition-transform`}
                                                />
                                                <span className="font-medium text-sm">{category.name}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <Link href="/about" className="btn-ghost">
                                About
                            </Link>
                        </nav>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2">
                            {/* Search Button */}
                            <button
                                onClick={() => setIsSearchOpen(true)}
                                className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                aria-label="Search"
                            >
                                <Search className="w-5 h-5" />
                            </button>

                            {/* Theme Toggle */}
                            <button
                                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                aria-label="Toggle theme"
                            >
                                {theme === 'dark' ? (
                                    <Sun className="w-5 h-5" />
                                ) : (
                                    <Moon className="w-5 h-5" />
                                )}
                            </button>

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="lg:hidden p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                aria-label="Toggle menu"
                            >
                                {isMobileMenuOpen ? (
                                    <X className="w-5 h-5" />
                                ) : (
                                    <Menu className="w-5 h-5" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="lg:hidden overflow-hidden"
                        >
                            <div className="container mx-auto px-4 py-4">
                                <nav className="flex flex-col gap-2">
                                    <Link
                                        href="/"
                                        className="btn-ghost justify-start"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        Home
                                    </Link>

                                    <div className="py-2">
                                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-4">
                                            Categories
                                        </span>
                                        <div className="mt-2 grid grid-cols-2 gap-2">
                                            {categories.map((category) => (
                                                <Link
                                                    key={category.slug}
                                                    href={`/category/${category.slug}`}
                                                    className="flex items-center gap-2 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <category.icon className={`w-4 h-4 ${category.color}`} />
                                                    <span className="text-sm font-medium">{category.name}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>

                                    <Link
                                        href="/about"
                                        className="btn-ghost justify-start"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        About
                                    </Link>
                                </nav>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Search Modal */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/50 backdrop-blur-sm"
                        onClick={() => setIsSearchOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            className="w-full max-w-2xl mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="glass-card p-2">
                                <div className="flex items-center gap-4 px-4">
                                    <Search className="w-5 h-5 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search articles, topics, or keywords..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="flex-1 py-4 bg-transparent outline-none text-lg"
                                        autoFocus
                                    />
                                    <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-700 rounded">
                                        ESC
                                    </kbd>
                                </div>

                                {searchQuery && (
                                    <div className="border-t border-slate-200 dark:border-slate-700 p-4">
                                        <p className="text-sm text-slate-500">
                                            Press Enter to search for &quot;{searchQuery}&quot;
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header Spacer */}
            <div className="h-20" />
        </>
    );
}
