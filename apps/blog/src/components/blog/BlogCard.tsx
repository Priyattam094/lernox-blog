'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Calendar, ArrowRight, TrendingUp } from 'lucide-react';
import type { Blog } from '@lernox/shared';

interface BlogCardProps {
    blog: Blog;
    featured?: boolean;
    index?: number;
}

export default function BlogCard({ blog, featured = false, index = 0 }: BlogCardProps) {
    const categoryColors: Record<string, string> = {
        'ai-ml': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
        'web-development': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
        'cloud-computing': 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
        'cybersecurity': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
        'data-science': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
        'app-development': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
        'startups': 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
        'hot-topics': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
        default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };

    const formatDate = (date: Date | null) => {
        if (!date) return 'Draft';
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const primaryCategory = blog.category?.[0] || 'default';
    const categoryColor = categoryColors[primaryCategory] || categoryColors.default;

    if (featured) {
        return (
            <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="blog-card group relative overflow-hidden"
            >
                <Link href={`/blog/${blog.slug}`} className="block">
                    <div className="grid md:grid-cols-2 gap-0">
                        {/* Image */}
                        <div className="relative aspect-[16/9] md:aspect-auto md:min-h-[320px] overflow-hidden">
                            <Image
                                src={blog.coverImage || '/images/placeholder.jpg'}
                                alt={blog.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent md:hidden" />

                            {/* Hot Topic Badge */}
                            {blog.hotTopic && (
                                <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
                                    <TrendingUp className="w-3.5 h-3.5" />
                                    Hot Topic
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="p-6 md:p-8 flex flex-col justify-center">
                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                <span className={`category-badge ${categoryColor}`}>
                                    {primaryCategory.replace('-', ' ')}
                                </span>
                            </div>

                            <h2 className="text-2xl md:text-3xl font-display font-bold mb-3 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
                                {blog.title}
                            </h2>

                            <p className="text-slate-600 dark:text-slate-400 mb-6 line-clamp-3">
                                {blog.excerpt || blog.summary}
                            </p>

                            <div className="flex items-center justify-between mt-auto">
                                <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4" />
                                        {formatDate(blog.publishedAt)}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4" />
                                        {blog.readingTime} min read
                                    </span>
                                </div>

                                <span className="flex items-center gap-1 text-brand-600 dark:text-brand-400 font-semibold group-hover:gap-2 transition-all">
                                    Read
                                    <ArrowRight className="w-4 h-4" />
                                </span>
                            </div>
                        </div>
                    </div>
                </Link>
            </motion.article>
        );
    }

    return (
        <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="blog-card group"
        >
            <Link href={`/blog/${blog.slug}`} className="block">
                {/* Image */}
                <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                        src={blog.coverImage || '/images/placeholder.jpg'}
                        alt={blog.title}
                        fill
                        className="blog-card-image"
                    />

                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                        <span className={`category-badge ${categoryColor} backdrop-blur-sm`}>
                            {primaryCategory.replace('-', ' ')}
                        </span>
                    </div>

                    {/* Hot Topic Badge */}
                    {blog.hotTopic && (
                        <div className="absolute top-4 right-4 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full">
                            <TrendingUp className="w-3 h-3" />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-5">
                    <h3 className="text-lg font-display font-bold mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
                        {blog.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                        {blog.excerpt || blog.summary}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDate(blog.publishedAt)}
                            </span>
                            <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {blog.readingTime} min
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.article>
    );
}
