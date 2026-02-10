import { MetadataRoute } from 'next';

// In production, fetch from Firebase
const blogs = [
    { slug: 'future-of-ai-llm-software-development', updatedAt: '2024-01-25' },
    { slug: 'scalable-apis-nextjs-14-server-actions', updatedAt: '2024-01-24' },
    { slug: 'kubernetes-2024-production-best-practices', updatedAt: '2024-01-23' },
    { slug: 'zero-trust-security-authentication-patterns', updatedAt: '2024-01-22' },
];

const categories = [
    'ai-ml',
    'web-development',
    'cloud-computing',
    'cybersecurity',
    'data-science',
    'app-development',
    'devops',
    'startups',
    'hot-topics',
];

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://blog.lernox.in';

    // Static pages
    const staticPages: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        {
            url: `${baseUrl}/about`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
    ];

    // Category pages
    const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
        url: `${baseUrl}/category/${category}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }));

    // Blog pages
    const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
        url: `${baseUrl}/blog/${blog.slug}`,
        lastModified: new Date(blog.updatedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.9,
    }));

    return [...staticPages, ...categoryPages, ...blogPages];
}
