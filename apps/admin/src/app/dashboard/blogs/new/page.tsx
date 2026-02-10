'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import {
    Save,
    Eye,
    Send,
    Settings,
    Bot,
    FileText,
    Loader2,
    ArrowLeft,
    X,
} from 'lucide-react';
import Link from 'next/link';
import RichTextEditor from '@/components/editor/RichTextEditor';
import ImageUpload from '@/components/editor/ImageUpload';
import { db } from '@lernox/shared';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

const CATEGORIES = [
    { value: 'ai-ml', label: 'AI & Machine Learning' },
    { value: 'web-development', label: 'Web Development' },
    { value: 'cloud-computing', label: 'Cloud Computing' },
    { value: 'cybersecurity', label: 'Cybersecurity' },
    { value: 'data-science', label: 'Data Science' },
    { value: 'app-development', label: 'App Development' },
    { value: 'devops', label: 'DevOps' },
    { value: 'startups', label: 'Startups' },
    { value: 'hot-topics', label: 'Hot Topics' },
];

interface BlogFormData {
    title: string;
    slug: string;
    content: string;
    summary: string;
    coverImage: string;
    category: string[];
    tags: string[];
    featured: boolean;
    hotTopic: boolean;
    seo: {
        title: string;
        description: string;
        keywords: string[];
    };
}

export default function NewBlogPage() {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [activeTab, setActiveTab] = useState<'content' | 'seo' | 'settings'>('content');
    const [tagInput, setTagInput] = useState('');

    const [formData, setFormData] = useState<BlogFormData>({
        title: '',
        slug: '',
        content: '',
        summary: '',
        coverImage: '',
        category: [],
        tags: [],
        featured: false,
        hotTopic: false,
        seo: {
            title: '',
            description: '',
            keywords: [],
        },
    });

    // Generate slug from title
    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        setFormData((prev) => ({
            ...prev,
            title,
            slug: generateSlug(title),
        }));
    };

    const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            if (!formData.tags.includes(tagInput.trim())) {
                setFormData((prev) => ({
                    ...prev,
                    tags: [...prev.tags, tagInput.trim()],
                }));
            }
            setTagInput('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setFormData((prev) => ({
            ...prev,
            tags: prev.tags.filter((tag) => tag !== tagToRemove),
        }));
    };

    const handleCategoryChange = (categoryValue: string) => {
        setFormData((prev) => {
            const isSelected = prev.category.includes(categoryValue);
            return {
                ...prev,
                category: isSelected
                    ? prev.category.filter((c) => c !== categoryValue)
                    : [...prev.category, categoryValue],
            };
        });
    };

    const saveBlog = async (status: 'draft' | 'published') => {
        // Validation
        if (!formData.title.trim()) {
            toast.error('Please enter a title');
            return;
        }

        if (!formData.content.trim()) {
            toast.error('Please add some content');
            return;
        }

        if (formData.category.length === 0) {
            toast.error('Please select at least one category');
            return;
        }

        const isPublishing = status === 'published';
        if (isPublishing) {
            setPublishing(true);
        } else {
            setSaving(true);
        }

        try {
            // Calculate reading time (approx 200 words per minute)
            const wordCount = formData.content.split(/\s+/).length;
            const readingTime = Math.max(1, Math.ceil(wordCount / 200));

            const blogData = {
                title: formData.title,
                slug: formData.slug,
                content: formData.content,
                summary: formData.summary || formData.content.slice(0, 160).replace(/<[^>]*>/g, ''),
                excerpt: formData.summary || formData.content.slice(0, 100).replace(/<[^>]*>/g, ''),
                coverImage: formData.coverImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200',
                category: formData.category,
                tags: formData.tags,
                author: {
                    id: 'admin',
                    name: 'Lernox Team',
                    email: 'team@lernox.in',
                    avatar: '',
                    bio: 'Technology insights from Lernox Technologies.',
                    role: 'Admin',
                },
                status: status,
                seo: {
                    title: formData.seo.title || formData.title,
                    description: formData.seo.description || formData.summary || '',
                    keywords: formData.seo.keywords.length > 0 ? formData.seo.keywords : formData.tags,
                    ogImage: formData.coverImage,
                    ogTitle: formData.seo.title || formData.title,
                    ogDescription: formData.seo.description || formData.summary || '',
                    twitterCard: 'summary_large_image' as const,
                    canonical: `https://blog.lernox.in/blog/${formData.slug}`,
                    robots: 'index, follow',
                    schema: {},
                },
                ai: {
                    seoScore: 0,
                    readabilityScore: 0,
                    intentMatch: 0,
                    optimizationLog: [],
                },
                metrics: {
                    views: 0,
                    reads: 0,
                    shares: 0,
                    avgReadTime: 0,
                    bounceRate: 0,
                },
                featured: formData.featured,
                hotTopic: formData.hotTopic,
                readingTime: readingTime,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
                publishedAt: status === 'published' ? Timestamp.now() : null,
            };

            // Save to Firestore
            const docRef = await addDoc(collection(db, 'blogs'), blogData);

            if (isPublishing) {
                toast.success('Blog published successfully!');
            } else {
                toast.success('Draft saved successfully!');
            }

            // Redirect to blogs list
            setTimeout(() => {
                router.push('/dashboard/blogs');
            }, 1000);
        } catch (error) {
            console.error('Error saving blog:', error);
            toast.error(`Failed to save blog: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setSaving(false);
            setPublishing(false);
        }
    };

    return (
        <div className="min-h-screen pb-20">
            <Toaster position="top-right" />

            {/* Header */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard/blogs"
                            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-lg font-bold">New Blog Post</h1>
                            <p className="text-sm text-slate-500">Create a new article</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => saveBlog('draft')}
                            disabled={saving || publishing}
                            className="btn-secondary"
                        >
                            {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            Save Draft
                        </button>
                        <button
                            onClick={() => saveBlog('published')}
                            disabled={saving || publishing}
                            className="btn-primary"
                        >
                            {publishing ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                            Publish
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 px-6 border-t border-slate-200 dark:border-slate-800">
                    {[
                        { id: 'content', label: 'Content', icon: FileText },
                        { id: 'seo', label: 'SEO', icon: Bot },
                        { id: 'settings', label: 'Settings', icon: Settings },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as 'content' | 'seo' | 'settings')}
                            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-6 py-8">
                {activeTab === 'content' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* Title */}
                        <div>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={handleTitleChange}
                                placeholder="Enter your blog title..."
                                className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder-slate-400"
                            />
                            <p className="text-sm text-slate-500 mt-2">
                                Slug: <span className="font-mono">{formData.slug || 'your-blog-slug'}</span>
                            </p>
                        </div>

                        {/* Cover Image */}
                        <div>
                            <ImageUpload
                                value={formData.coverImage}
                                onChange={(url) =>
                                    setFormData((prev) => ({ ...prev, coverImage: url }))
                                }
                            />
                        </div>

                        {/* Summary */}
                        <div>
                            <label className="label">Summary (for previews)</label>
                            <textarea
                                value={formData.summary}
                                onChange={(e) =>
                                    setFormData((prev) => ({ ...prev, summary: e.target.value }))
                                }
                                placeholder="Brief summary of your blog post..."
                                rows={3}
                                className="input resize-none"
                            />
                        </div>

                        {/* Categories */}
                        <div>
                            <label className="label">Categories</label>
                            <div className="flex flex-wrap gap-2">
                                {CATEGORIES.map((category) => (
                                    <button
                                        key={category.value}
                                        onClick={() => handleCategoryChange(category.value)}
                                        className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${formData.category.includes(category.value)
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-500'
                                            }`}
                                    >
                                        {category.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tags */}
                        <div>
                            <label className="label">Tags</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                                {formData.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-sm"
                                    >
                                        {tag}
                                        <button
                                            onClick={() => handleRemoveTag(tag)}
                                            className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                            <input
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleAddTag}
                                placeholder="Type a tag and press Enter..."
                                className="input"
                            />
                        </div>

                        {/* Editor */}
                        <div>
                            <label className="label">Content</label>
                            <RichTextEditor
                                content={formData.content}
                                onChange={(content) =>
                                    setFormData((prev) => ({ ...prev, content }))
                                }
                            />
                        </div>
                    </motion.div>
                )}

                {activeTab === 'seo' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <div className="card p-6">
                            <h3 className="font-bold text-lg mb-4">SEO Settings</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="label">SEO Title</label>
                                    <input
                                        type="text"
                                        value={formData.seo.title}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                seo: { ...prev.seo, title: e.target.value },
                                            }))
                                        }
                                        placeholder={formData.title || 'SEO optimized title...'}
                                        className="input"
                                    />
                                    <p className="text-xs text-slate-500 mt-1">
                                        {formData.seo.title.length}/60 characters
                                    </p>
                                </div>

                                <div>
                                    <label className="label">Meta Description</label>
                                    <textarea
                                        value={formData.seo.description}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                seo: { ...prev.seo, description: e.target.value },
                                            }))
                                        }
                                        placeholder="Compelling meta description..."
                                        rows={3}
                                        className="input resize-none"
                                    />
                                    <p className="text-xs text-slate-500 mt-1">
                                        {formData.seo.description.length}/160 characters
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Google Preview */}
                        <div className="card p-6">
                            <h3 className="font-bold text-lg mb-4">Google Preview</h3>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-blue-600 text-lg hover:underline cursor-pointer">
                                    {formData.seo.title || formData.title || 'Your Blog Title'}
                                </p>
                                <p className="text-green-700 text-sm">
                                    blog.lernox.in/blog/{formData.slug || 'your-blog-slug'}
                                </p>
                                <p className="text-slate-600 text-sm mt-1">
                                    {formData.seo.description || formData.summary || 'Your meta description will appear here...'}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === 'settings' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <div className="card p-6">
                            <h3 className="font-bold text-lg mb-4">Post Settings</h3>

                            <div className="space-y-4">
                                <label className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.featured}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                featured: e.target.checked,
                                            }))
                                        }
                                        className="w-5 h-5 rounded text-blue-600"
                                    />
                                    <div>
                                        <p className="font-medium">Featured Post</p>
                                        <p className="text-sm text-slate-500">
                                            Show this post in the featured section
                                        </p>
                                    </div>
                                </label>

                                <label className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.hotTopic}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                hotTopic: e.target.checked,
                                            }))
                                        }
                                        className="w-5 h-5 rounded text-orange-600"
                                    />
                                    <div>
                                        <p className="font-medium">Hot Topic</p>
                                        <p className="text-sm text-slate-500">
                                            Mark as trending/hot topic
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
