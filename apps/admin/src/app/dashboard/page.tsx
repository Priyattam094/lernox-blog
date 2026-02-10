'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    FileText,
    Eye,
    TrendingUp,
    Clock,
    ArrowUpRight,
    Plus,
    Bot,
    BarChart3,
    Zap,
    Loader2,
} from 'lucide-react';
import { db } from '@lernox/shared';
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';

interface DashboardStats {
    totalBlogs: number;
    publishedBlogs: number;
    draftBlogs: number;
    totalViews: number;
}

interface RecentBlog {
    id: string;
    title: string;
    status: string;
    createdAt: Date;
}

const quickActions = [
    { name: 'New Blog Post', icon: Plus, href: '/dashboard/blogs/new', color: 'bg-blue-600' },
    { name: 'AI Optimize', icon: Bot, href: '/dashboard/ai-tools', color: 'bg-purple-600' },
    { name: 'View Analytics', icon: BarChart3, href: '/dashboard/analytics', color: 'bg-green-600' },
];

export default function DashboardPage() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<DashboardStats>({
        totalBlogs: 0,
        publishedBlogs: 0,
        draftBlogs: 0,
        totalViews: 0,
    });
    const [recentBlogs, setRecentBlogs] = useState<RecentBlog[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch all blogs
                const allBlogsQuery = query(collection(db, 'blogs'));
                const allBlogsSnapshot = await getDocs(allBlogsQuery);

                let totalViews = 0;
                let publishedCount = 0;
                let draftCount = 0;

                allBlogsSnapshot.docs.forEach((doc) => {
                    const data = doc.data();
                    totalViews += data.metrics?.views || 0;
                    if (data.status === 'published') publishedCount++;
                    if (data.status === 'draft') draftCount++;
                });

                setStats({
                    totalBlogs: allBlogsSnapshot.size,
                    publishedBlogs: publishedCount,
                    draftBlogs: draftCount,
                    totalViews: totalViews,
                });

                // Fetch recent blogs
                const recentQuery = query(
                    collection(db, 'blogs'),
                    orderBy('createdAt', 'desc'),
                    limit(5)
                );
                const recentSnapshot = await getDocs(recentQuery);
                const recentData = recentSnapshot.docs.map((doc) => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        title: data.title || '',
                        status: data.status || 'draft',
                        createdAt: data.createdAt?.toDate() || new Date(),
                    };
                });
                setRecentBlogs(recentData);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
        );
    }

    const statCards = [
        { name: 'Total Blogs', value: stats.totalBlogs, icon: FileText, color: 'bg-blue-500' },
        { name: 'Published', value: stats.publishedBlogs, icon: Eye, color: 'bg-green-500' },
        { name: 'Drafts', value: stats.draftBlogs, icon: Clock, color: 'bg-amber-500' },
        { name: 'Total Views', value: stats.totalViews, icon: TrendingUp, color: 'bg-purple-500' },
    ];

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-slate-500 mt-1">
                    Welcome back! Here&apos;s what&apos;s happening with your blog.
                </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap gap-3">
                {quickActions.map((action) => (
                    <Link
                        key={action.name}
                        href={action.href}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 ${action.color} text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity`}
                    >
                        <action.icon className="w-4 h-4" />
                        {action.name}
                    </Link>
                ))}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, index) => (
                    <motion.div
                        key={stat.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="card p-6"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-slate-500">{stat.name}</p>
                                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                            </div>
                            <div className={`p-2.5 rounded-xl ${stat.color}`}>
                                <stat.icon className="w-5 h-5 text-white" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Recent Blogs */}
            <div className="card">
                <div className="card-header flex items-center justify-between">
                    <h2 className="font-bold">Recent Blogs</h2>
                    <Link
                        href="/dashboard/blogs"
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                    >
                        View All
                        <ArrowUpRight className="w-4 h-4" />
                    </Link>
                </div>

                {recentBlogs.length === 0 ? (
                    <div className="p-12 text-center">
                        <FileText className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                        <h3 className="font-semibold text-lg mb-2">No blogs yet</h3>
                        <p className="text-slate-500 mb-4">Create your first blog post to get started.</p>
                        <Link href="/dashboard/blogs/new" className="btn-primary inline-flex">
                            <Plus className="w-4 h-4" />
                            Create Blog
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentBlogs.map((blog) => (
                                    <tr key={blog.id}>
                                        <td className="font-medium max-w-xs truncate">{blog.title}</td>
                                        <td>
                                            <span
                                                className={`badge ${blog.status === 'published'
                                                        ? 'badge-success'
                                                        : 'badge-warning'
                                                    }`}
                                            >
                                                {blog.status}
                                            </span>
                                        </td>
                                        <td className="text-slate-500">
                                            {new Date(blog.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <Link
                                                href={`/dashboard/blogs/${blog.id}/edit`}
                                                className="btn-ghost text-xs px-2 py-1"
                                            >
                                                Edit
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* AI Insights */}
            <div className="card p-6">
                <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500">
                        <Zap className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold text-lg mb-2">AI Insights</h3>
                        {stats.totalBlogs === 0 ? (
                            <p className="text-slate-600 dark:text-slate-400 mb-4">
                                Create your first blog post to unlock AI-powered content optimization and SEO suggestions.
                            </p>
                        ) : (
                            <p className="text-slate-600 dark:text-slate-400 mb-4">
                                You have {stats.totalBlogs} blog{stats.totalBlogs !== 1 ? 's' : ''}. Use AI to optimize your content for better SEO performance.
                            </p>
                        )}
                        <Link
                            href="/dashboard/blogs/new"
                            className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                        >
                            {stats.totalBlogs === 0 ? 'Get Started' : 'Create New Post'}
                            <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
