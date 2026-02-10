'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    Plus,
    Search,
    MoreHorizontal,
    Edit,
    Trash2,
    ExternalLink,
    Copy,
    FileText,
    Loader2,
} from 'lucide-react';
import { db } from '@lernox/shared';
import { collection, getDocs, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import toast, { Toaster } from 'react-hot-toast';

interface Blog {
    id: string;
    title: string;
    slug: string;
    status: string;
    category: string[];
    createdAt: Date;
    featured: boolean;
}

export default function BlogsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [openMenu, setOpenMenu] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [blogs, setBlogs] = useState<Blog[]>([]);

    const fetchBlogs = async () => {
        try {
            setLoading(true);
            const q = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            const blogData = snapshot.docs.map((doc) => {
                const data = doc.data();
                return {
                    id: doc.id,
                    title: data.title || '',
                    slug: data.slug || '',
                    status: data.status || 'draft',
                    category: data.category || [],
                    createdAt: data.createdAt?.toDate() || new Date(),
                    featured: data.featured || false,
                };
            });
            setBlogs(blogData);
        } catch (error) {
            console.error('Error fetching blogs:', error);
            toast.error('Failed to load blogs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this blog?')) return;

        try {
            await deleteDoc(doc(db, 'blogs', id));
            toast.success('Blog deleted');
            setBlogs((prev) => prev.filter((blog) => blog.id !== id));
        } catch (error) {
            console.error('Error deleting blog:', error);
            toast.error('Failed to delete blog');
        }
        setOpenMenu(null);
    };

    const filteredBlogs = blogs.filter((blog) => {
        const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || blog.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'published':
                return 'badge-success';
            case 'draft':
                return 'badge-warning';
            case 'review':
                return 'badge-info';
            default:
                return 'badge-info';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Toaster position="top-right" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Blogs</h1>
                    <p className="text-slate-500 mt-1">
                        {blogs.length} blog{blogs.length !== 1 ? 's' : ''} total
                    </p>
                </div>
                <Link href="/dashboard/blogs/new" className="btn-primary">
                    <Plus className="w-4 h-4" />
                    New Blog Post
                </Link>
            </div>

            {/* Filters */}
            <div className="card p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search blogs..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input pl-10"
                        />
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="input w-auto min-w-[140px]"
                        >
                            <option value="all">All Status</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="review">In Review</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Blogs List */}
            {blogs.length === 0 ? (
                <div className="card p-12 text-center">
                    <FileText className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                    <h3 className="font-semibold text-xl mb-2">No blogs yet</h3>
                    <p className="text-slate-500 mb-6 max-w-md mx-auto">
                        Start creating amazing content for your audience. Your first blog post is just a click away.
                    </p>
                    <Link href="/dashboard/blogs/new" className="btn-primary inline-flex">
                        <Plus className="w-4 h-4" />
                        Create Your First Blog
                    </Link>
                </div>
            ) : (
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Status</th>
                                    <th>Category</th>
                                    <th>Date</th>
                                    <th className="w-12"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBlogs.map((blog, index) => (
                                    <motion.tr
                                        key={blog.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div>
                                                    <p className="font-medium max-w-md truncate">{blog.title}</p>
                                                    <p className="text-xs text-slate-500 mt-0.5">/{blog.slug}</p>
                                                </div>
                                                {blog.featured && (
                                                    <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                                        Featured
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${getStatusBadge(blog.status)}`}>
                                                {blog.status}
                                            </span>
                                        </td>
                                        <td className="text-slate-600 dark:text-slate-400">
                                            {blog.category[0] || '-'}
                                        </td>
                                        <td className="text-slate-500">
                                            {new Date(blog.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setOpenMenu(openMenu === blog.id ? null : blog.id)}
                                                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                                                >
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </button>

                                                {openMenu === blog.id && (
                                                    <div className="absolute right-0 top-full mt-1 w-48 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-10">
                                                        <Link
                                                            href={`/dashboard/blogs/${blog.id}/edit`}
                                                            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                            Edit
                                                        </Link>
                                                        <a
                                                            href={`https://blog.lernox.in/blog/${blog.slug}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        >
                                                            <ExternalLink className="w-4 h-4" />
                                                            View Live
                                                        </a>
                                                        <hr className="my-2 border-slate-200 dark:border-slate-700" />
                                                        <button
                                                            onClick={() => handleDelete(blog.id)}
                                                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredBlogs.length === 0 && blogs.length > 0 && (
                        <div className="text-center py-12">
                            <p className="text-slate-500">No blogs match your search</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
