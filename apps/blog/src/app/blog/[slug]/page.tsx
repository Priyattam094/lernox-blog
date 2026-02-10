import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
    Calendar,
    Clock,
    Eye,
    Share2,
    Twitter,
    Linkedin,
    Facebook,
    ChevronRight,
    ArrowLeft,
    User,
    Tag,
} from 'lucide-react';
import ReadingProgress from '@/components/blog/ReadingProgress';
import TableOfContents from '@/components/blog/TableOfContents';
import BlogCard from '@/components/blog/BlogCard';
import CopyLinkButton from '@/components/blog/CopyLinkButton';
import type { Blog } from '@lernox/shared';

interface PageProps {
    params: Promise<{ slug: string }>;
}

// TODO: Fetch blog from Firebase
async function getBlog(slug: string): Promise<Blog | null> {
    // In production, fetch from Firebase using:
    // import { getBlogBySlug } from '@lernox/shared';
    // return await getBlogBySlug(slug);
    return null;
}

// TODO: Fetch related blogs from Firebase
async function getRelatedBlogs(category: string[], currentId: string): Promise<Blog[]> {
    // In production, fetch from Firebase
    return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const blog = await getBlog(slug);

    if (!blog) {
        return { title: 'Blog Not Found' };
    }

    return {
        title: blog.seo?.title || blog.title,
        description: blog.seo?.description || blog.summary,
        keywords: blog.seo?.keywords,
        authors: [{ name: blog.author?.name || 'Lernox Team' }],
        openGraph: {
            title: blog.seo?.ogTitle || blog.title,
            description: blog.seo?.ogDescription || blog.summary,
            url: `https://blog.lernox.in/blog/${blog.slug}`,
            siteName: 'Lernox Blog',
            images: [
                {
                    url: blog.seo?.ogImage || blog.coverImage,
                    width: 1200,
                    height: 630,
                    alt: blog.title,
                },
            ],
            type: 'article',
            publishedTime: blog.publishedAt?.toISOString(),
            modifiedTime: blog.updatedAt.toISOString(),
            authors: [blog.author?.name || 'Lernox Team'],
            tags: blog.tags,
        },
        twitter: {
            card: blog.seo?.twitterCard,
            title: blog.seo?.ogTitle || blog.title,
            description: blog.seo?.ogDescription || blog.summary,
            images: [blog.seo?.ogImage || blog.coverImage],
        },
        alternates: {
            canonical: blog.seo?.canonical || `https://blog.lernox.in/blog/${blog.slug}`,
        },
    };
}

// Generate JSON-LD Schema
function generateSchema(blog: Blog) {
    const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: blog.title,
        description: blog.summary,
        image: blog.coverImage,
        datePublished: blog.publishedAt?.toISOString(),
        dateModified: blog.updatedAt.toISOString(),
        author: {
            '@type': 'Person',
            name: blog.author?.name || 'Lernox Team',
            url: `https://blog.lernox.in/author/${blog.author?.id}`,
        },
        publisher: {
            '@type': 'Organization',
            name: 'Lernox Technologies Private Limited',
            logo: {
                '@type': 'ImageObject',
                url: 'https://blog.lernox.in/logo.png',
            },
        },
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `https://blog.lernox.in/blog/${blog.slug}`,
        },
    };

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://blog.lernox.in',
            },
            {
                '@type': 'ListItem',
                position: 2,
                name: blog.category[0]?.replace('-', ' ') || 'Blog',
                item: `https://blog.lernox.in/category/${blog.category[0]}`,
            },
            {
                '@type': 'ListItem',
                position: 3,
                name: blog.title,
                item: `https://blog.lernox.in/blog/${blog.slug}`,
            },
        ],
    };

    return { articleSchema, breadcrumbSchema };
}

export default async function BlogPage({ params }: PageProps) {
    const { slug } = await params;
    const blog = await getBlog(slug);

    if (!blog) {
        notFound();
    }

    const relatedBlogs = await getRelatedBlogs(blog.category, blog.id);
    const { articleSchema, breadcrumbSchema } = generateSchema(blog);

    const formatDate = (date: Date | null) => {
        if (!date) return 'Draft';
        return new Date(date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const shareUrl = `https://blog.lernox.in/blog/${blog.slug}`;
    const shareText = encodeURIComponent(blog.title);

    return (
        <>
            {/* JSON-LD Schema */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />

            <ReadingProgress />

            <div className="min-h-screen">
                {/* Hero Section */}
                <section className="relative pt-8 pb-16">
                    <div className="container mx-auto px-4 lg:px-8">
                        {/* Breadcrumb */}
                        <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-8">
                            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                Home
                            </Link>
                            <ChevronRight className="w-4 h-4" />
                            <Link
                                href={`/category/${blog.category[0]}`}
                                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors capitalize"
                            >
                                {blog.category[0]?.replace('-', ' ')}
                            </Link>
                            <ChevronRight className="w-4 h-4" />
                            <span className="text-slate-900 dark:text-white truncate max-w-[200px]">
                                {blog.title}
                            </span>
                        </nav>

                        {/* Back Link */}
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-6"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Home
                        </Link>

                        {/* Categories */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {blog.category.map((cat) => (
                                <Link
                                    key={cat}
                                    href={`/category/${cat}`}
                                    className="category-badge bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors"
                                >
                                    {cat.replace('-', ' ')}
                                </Link>
                            ))}
                        </div>

                        {/* Title */}
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-balance max-w-4xl">
                            {blog.title}
                        </h1>

                        {/* Meta Info */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-8">
                            {blog.author && (
                                <div className="flex items-center gap-2">
                                    {blog.author.avatar && (
                                        <Image
                                            src={blog.author.avatar}
                                            alt={blog.author.name}
                                            width={32}
                                            height={32}
                                            className="rounded-full"
                                        />
                                    )}
                                    <span className="font-medium text-slate-900 dark:text-white">
                                        {blog.author.name}
                                    </span>
                                </div>
                            )}
                            <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                {formatDate(blog.publishedAt)}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                {blog.readingTime} min read
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Eye className="w-4 h-4" />
                                {blog.metrics?.views?.toLocaleString() || 0} views
                            </span>
                        </div>

                        {/* Cover Image */}
                        {blog.coverImage && (
                            <div className="relative aspect-[21/9] rounded-2xl overflow-hidden mb-8">
                                <Image
                                    src={blog.coverImage}
                                    alt={blog.title}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            </div>
                        )}
                    </div>
                </section>

                {/* Content Section */}
                <section className="pb-16">
                    <div className="container mx-auto px-4 lg:px-8">
                        <div className="flex gap-12">
                            {/* Main Content */}
                            <article className="flex-1 max-w-3xl">
                                <div
                                    className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:text-pink-500 prose-pre:bg-slate-900 dark:prose-pre:bg-slate-950"
                                    dangerouslySetInnerHTML={{ __html: formatContent(blog.content) }}
                                />

                                {/* Tags */}
                                {blog.tags.length > 0 && (
                                    <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Tag className="w-5 h-5 text-slate-400" />
                                            <span className="font-semibold">Tags</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {blog.tags.map((tag) => (
                                                <Link
                                                    key={tag}
                                                    href={`/tag/${tag.toLowerCase().replace(/\s+/g, '-')}`}
                                                    className="px-3 py-1.5 text-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                                >
                                                    {tag}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Share Section */}
                                <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Share2 className="w-5 h-5 text-slate-400" />
                                        <span className="font-semibold">Share this article</span>
                                    </div>
                                    <div className="flex gap-3">
                                        <a
                                            href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-500 transition-colors"
                                        >
                                            <Twitter className="w-5 h-5" />
                                        </a>
                                        <a
                                            href={`https://www.linkedin.com/shareArticle?mini=true&url=${shareUrl}&title=${shareText}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 transition-colors"
                                        >
                                            <Linkedin className="w-5 h-5" />
                                        </a>
                                        <a
                                            href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-700 transition-colors"
                                        >
                                            <Facebook className="w-5 h-5" />
                                        </a>
                                        <CopyLinkButton url={shareUrl} />
                                    </div>
                                </div>

                                {/* Author Box */}
                                {blog.author && (
                                    <div className="mt-12 glass-card p-6">
                                        <div className="flex items-start gap-4">
                                            {blog.author.avatar && (
                                                <Image
                                                    src={blog.author.avatar}
                                                    alt={blog.author.name}
                                                    width={64}
                                                    height={64}
                                                    className="rounded-xl"
                                                />
                                            )}
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <User className="w-4 h-4 text-slate-400" />
                                                    <span className="text-sm text-slate-500 dark:text-slate-400">
                                                        Written by
                                                    </span>
                                                </div>
                                                <h3 className="text-lg font-bold mb-2">
                                                    {blog.author.name}
                                                </h3>
                                                {blog.author.bio && (
                                                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">
                                                        {blog.author.bio}
                                                    </p>
                                                )}
                                                <div className="flex gap-2">
                                                    {blog.author.social?.twitter && (
                                                        <a
                                                            href={blog.author.social.twitter}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:text-blue-600 transition-colors"
                                                        >
                                                            <Twitter className="w-4 h-4" />
                                                        </a>
                                                    )}
                                                    {blog.author.social?.linkedin && (
                                                        <a
                                                            href={blog.author.social.linkedin}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:text-blue-600 transition-colors"
                                                        >
                                                            <Linkedin className="w-4 h-4" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </article>

                            {/* Sidebar - Table of Contents */}
                            <TableOfContents />
                        </div>
                    </div>
                </section>

                {/* Related Articles */}
                {relatedBlogs.length > 0 && (
                    <section className="py-16 bg-slate-50/50 dark:bg-slate-900/50">
                        <div className="container mx-auto px-4 lg:px-8">
                            <h2 className="text-2xl font-bold mb-8">
                                Related Articles
                            </h2>
                            <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                                {relatedBlogs.map((relatedBlog, index) => (
                                    <BlogCard key={relatedBlog.id} blog={relatedBlog} index={index} />
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

// Helper function to format markdown content to HTML
function formatContent(content: string): string {
    // Basic markdown to HTML conversion
    // In production, use a proper markdown parser like remark/rehype
    let html = content
        .replace(/^### (.*$)/gim, '<h3 id="$1">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 id="$1">$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*)\*/gim, '<em>$1</em>')
        .replace(/```(\w+)?\n([\s\S]*?)```/gim, '<pre><code class="language-$1">$2</code></pre>')
        .replace(/`([^`]+)`/gim, '<code>$1</code>')
        .replace(/^- (.*$)/gim, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/\n\n/gim, '</p><p>')
        .replace(/^(?!<[h|p|ul|li|pre|code])/gim, '<p>')
        .replace(/(?<![\>])$/gim, '</p>');

    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p>\s*<h/g, '<h');
    html = html.replace(/<\/h(\d)>\s*<\/p>/g, '</h$1>');
    html = html.replace(/<p>\s*<pre/g, '<pre');
    html = html.replace(/<\/pre>\s*<\/p>/g, '</pre>');
    html = html.replace(/<p>\s*<ul/g, '<ul');
    html = html.replace(/<\/ul>\s*<\/p>/g, '</ul>');

    return html;
}
