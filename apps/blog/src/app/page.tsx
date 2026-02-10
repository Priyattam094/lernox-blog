'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    Sparkles,
    Code,
    Cloud,
    Shield,
    Database,
    Smartphone,
    Rocket,
    Zap,
    FileText,
    Loader2,
} from 'lucide-react';
import BlogCard from '@/components/blog/BlogCard';
import type { Blog } from '@lernox/shared';
import { db } from '@lernox/shared';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';

const categories = [
    { name: 'AI & ML', slug: 'ai-ml', icon: Sparkles, color: 'from-purple-500 to-pink-500' },
    { name: 'Web Dev', slug: 'web-development', icon: Code, color: 'from-blue-500 to-cyan-500' },
    { name: 'Cloud', slug: 'cloud-computing', icon: Cloud, color: 'from-sky-500 to-blue-500' },
    { name: 'Security', slug: 'cybersecurity', icon: Shield, color: 'from-red-500 to-orange-500' },
    { name: 'Data Science', slug: 'data-science', icon: Database, color: 'from-green-500 to-emerald-500' },
    { name: 'Mobile', slug: 'app-development', icon: Smartphone, color: 'from-indigo-500 to-purple-500' },
    { name: 'Startups', slug: 'startups', icon: Rocket, color: 'from-orange-500 to-amber-500' },
    { name: 'Hot Topics', slug: 'hot-topics', icon: Zap, color: 'from-pink-500 to-rose-500' },
];

export default function HomePage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const q = query(
                    collection(db, 'blogs'),
                    where('status', '==', 'published'),
                    orderBy('publishedAt', 'desc'),
                    limit(6)
                );
                const snapshot = await getDocs(q);
                const blogData = snapshot.docs.map((doc) => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate() || new Date(),
                        updatedAt: data.updatedAt?.toDate() || new Date(),
                        publishedAt: data.publishedAt?.toDate() || null,
                    } as Blog;
                });
                setBlogs(blogData);
            } catch (error) {
                console.error('Error fetching blogs:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="relative overflow-hidden pt-20 pb-32 hero-mesh">
                <div className="container mx-auto px-4 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-4xl mx-auto text-center"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6">
                            <Sparkles className="w-4 h-4" />
                            AI-Powered Tech Insights
                        </div>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-balance">
                            Where Technology
                            <span className="gradient-text block">Meets Innovation</span>
                        </h1>
                        <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
                            Explore cutting-edge insights on AI, cloud computing, cybersecurity, and the latest in tech.
                            Powered by Lernox Technologies.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="#blogs" className="btn-primary">
                                Explore Articles
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <Link href="/about" className="btn-secondary">
                                About Lernox
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Categories */}
            <section className="py-16 -mt-16 relative z-10">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                        {categories.map((category, index) => (
                            <motion.div
                                key={category.slug}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Link
                                    href={`/category/${category.slug}`}
                                    className="glass-card p-4 flex flex-col items-center gap-3 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                                >
                                    <div className={`p-3 rounded-xl bg-gradient-to-br ${category.color}`}>
                                        <category.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="text-sm font-medium text-center">{category.name}</span>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Latest Articles */}
            <section id="blogs" className="py-16">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-3xl font-bold mb-2">Latest Articles</h2>
                            <p className="text-slate-600 dark:text-slate-400">
                                Fresh insights and tutorials from our team
                            </p>
                        </div>
                        {blogs.length > 0 && (
                            <Link
                                href="/blogs"
                                className="hidden sm:inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium hover:gap-3 transition-all"
                            >
                                View All
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        )}
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-16">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                    ) : blogs.length === 0 ? (
                        <div className="glass-card p-16 text-center">
                            <FileText className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                            <h3 className="font-semibold text-xl mb-2">No articles yet</h3>
                            <p className="text-slate-500 max-w-md mx-auto">
                                We&apos;re working on amazing content. Check back soon for insights on AI, cloud computing, and more!
                            </p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {blogs.map((blog, index) => (
                                <BlogCard key={blog.id} blog={blog} index={index} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Newsletter Section */}
            <section className="py-16 bg-gradient-to-br from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="max-w-2xl mx-auto text-center text-white">
                        <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
                        <p className="text-blue-100 mb-8">
                            Get the latest tech insights delivered to your inbox. No spam, just quality content.
                        </p>
                        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 px-5 py-4 bg-white/20 backdrop-blur-xl border border-white/30 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                            />
                            <button
                                type="submit"
                                className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors"
                            >
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}
