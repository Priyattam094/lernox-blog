import * as admin from "firebase-admin";
import { onRequest } from "firebase-functions/v2/https";
// Firestore triggers temporarily disabled - re-enable after Eventarc permissions propagate
// import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { logger } from "firebase-functions";

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();

// Types
interface BlogData {
    title: string;
    slug: string;
    content: string;
    summary: string;
    excerpt: string;
    coverImage: string;
    category: string[];
    tags: string[];
    author: {
        id: string;
        name: string;
        email: string;
        avatar: string;
        bio: string;
        role: string;
    };
    status: "draft" | "published" | "archived";
    seo: {
        title: string;
        description: string;
        keywords: string[];
        ogImage?: string;
        ogTitle?: string;
        ogDescription?: string;
        twitterCard?: string;
        canonical?: string;
        robots?: string;
    };
    metrics: {
        views: number;
        reads: number;
        shares: number;
        avgReadTime: number;
        bounceRate: number;
    };
    featured: boolean;
    hotTopic: boolean;
    readingTime: number;
    createdAt: admin.firestore.Timestamp;
    updatedAt: admin.firestore.Timestamp;
    publishedAt: admin.firestore.Timestamp | null;
}

// ============================================
// HTTP ENDPOINTS
// ============================================

/**
 * Get all published blogs
 * GET /api/blogs
 */
export const getBlogs = onRequest({ cors: true }, async (req, res) => {
    try {
        const { category, limit: limitParam = "10", page = "1" } = req.query;
        const limitNum = parseInt(limitParam as string, 10);
        const pageNum = parseInt(page as string, 10);

        let query: admin.firestore.Query = db.collection("blogs")
            .where("status", "==", "published")
            .orderBy("publishedAt", "desc");

        if (category) {
            query = query.where("category", "array-contains", category);
        }

        const snapshot = await query.limit(limitNum).get();

        const blogs = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));

        res.status(200).json({
            success: true,
            data: blogs,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total: blogs.length,
            },
        });
    } catch (error) {
        logger.error("Error fetching blogs:", error);
        res.status(500).json({ success: false, error: "Failed to fetch blogs" });
    }
});

/**
 * Get a single blog by slug
 * GET /api/blog?slug=my-blog-slug
 */
export const getBlog = onRequest({ cors: true }, async (req, res) => {
    try {
        const { slug } = req.query;

        if (!slug) {
            res.status(400).json({ success: false, error: "Slug is required" });
            return;
        }

        const snapshot = await db.collection("blogs")
            .where("slug", "==", slug)
            .where("status", "==", "published")
            .limit(1)
            .get();

        if (snapshot.empty) {
            res.status(404).json({ success: false, error: "Blog not found" });
            return;
        }

        const doc = snapshot.docs[0];
        const blog = { id: doc.id, ...doc.data() };

        // Increment view count
        await doc.ref.update({
            "metrics.views": admin.firestore.FieldValue.increment(1),
        });

        res.status(200).json({ success: true, data: blog });
    } catch (error) {
        logger.error("Error fetching blog:", error);
        res.status(500).json({ success: false, error: "Failed to fetch blog" });
    }
});

/**
 * Create a new blog (requires auth - for admin use)
 * POST /api/createBlog
 */
export const createBlog = onRequest({ cors: true }, async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).json({ success: false, error: "Method not allowed" });
        return;
    }

    try {
        const blogData = req.body;

        // Validate required fields
        if (!blogData.title || !blogData.content || !blogData.category) {
            res.status(400).json({
                success: false,
                error: "Title, content, and category are required",
            });
            return;
        }

        // Generate slug if not provided
        const slug = blogData.slug ||
            blogData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

        // Calculate reading time
        const wordCount = blogData.content.split(/\s+/).length;
        const readingTime = Math.max(1, Math.ceil(wordCount / 200));

        const newBlog: Partial<BlogData> = {
            title: blogData.title,
            slug: slug,
            content: blogData.content,
            summary: blogData.summary || blogData.content.slice(0, 160).replace(/<[^>]*>/g, ""),
            excerpt: blogData.excerpt || blogData.content.slice(0, 100).replace(/<[^>]*>/g, ""),
            coverImage: blogData.coverImage || "",
            category: blogData.category,
            tags: blogData.tags || [],
            author: blogData.author || {
                id: "admin",
                name: "Lernox Team",
                email: "team@lernox.in",
                avatar: "",
                bio: "Technology insights from Lernox Technologies.",
                role: "Admin",
            },
            status: blogData.status || "draft",
            seo: {
                title: blogData.seo?.title || blogData.title,
                description: blogData.seo?.description || blogData.summary || "",
                keywords: blogData.seo?.keywords || blogData.tags || [],
                ogImage: blogData.coverImage,
                ogTitle: blogData.title,
                ogDescription: blogData.summary || "",
                twitterCard: "summary_large_image",
                canonical: `https://blog.lernox.in/blog/${slug}`,
                robots: "index, follow",
            },
            metrics: {
                views: 0,
                reads: 0,
                shares: 0,
                avgReadTime: 0,
                bounceRate: 0,
            },
            featured: blogData.featured || false,
            hotTopic: blogData.hotTopic || false,
            readingTime: readingTime,
            createdAt: admin.firestore.Timestamp.now(),
            updatedAt: admin.firestore.Timestamp.now(),
            publishedAt: blogData.status === "published" ? admin.firestore.Timestamp.now() : null,
        };

        const docRef = await db.collection("blogs").add(newBlog);

        logger.info(`Blog created with ID: ${docRef.id}`);

        res.status(201).json({
            success: true,
            data: { id: docRef.id, ...newBlog },
        });
    } catch (error) {
        logger.error("Error creating blog:", error);
        res.status(500).json({ success: false, error: "Failed to create blog" });
    }
});

/**
 * Update a blog
 * PUT /api/updateBlog
 */
export const updateBlog = onRequest({ cors: true }, async (req, res) => {
    if (req.method !== "PUT" && req.method !== "POST") {
        res.status(405).json({ success: false, error: "Method not allowed" });
        return;
    }

    try {
        const { id, ...updateData } = req.body;

        if (!id) {
            res.status(400).json({ success: false, error: "Blog ID is required" });
            return;
        }

        const docRef = db.collection("blogs").doc(id);
        const doc = await docRef.get();

        if (!doc.exists) {
            res.status(404).json({ success: false, error: "Blog not found" });
            return;
        }

        // Update reading time if content changed
        if (updateData.content) {
            const wordCount = updateData.content.split(/\s+/).length;
            updateData.readingTime = Math.max(1, Math.ceil(wordCount / 200));
        }

        // Set publishedAt if status changed to published
        if (updateData.status === "published") {
            const currentData = doc.data() as BlogData;
            if (currentData.status !== "published") {
                updateData.publishedAt = admin.firestore.Timestamp.now();
            }
        }

        await docRef.update({
            ...updateData,
            updatedAt: admin.firestore.Timestamp.now(),
        });

        logger.info(`Blog updated: ${id}`);

        res.status(200).json({ success: true, data: { id, ...updateData } });
    } catch (error) {
        logger.error("Error updating blog:", error);
        res.status(500).json({ success: false, error: "Failed to update blog" });
    }
});

/**
 * Delete a blog
 * DELETE /api/deleteBlog?id=blogId
 */
export const deleteBlog = onRequest({ cors: true }, async (req, res) => {
    if (req.method !== "DELETE" && req.method !== "POST") {
        res.status(405).json({ success: false, error: "Method not allowed" });
        return;
    }

    try {
        const id = req.query.id || req.body.id;

        if (!id) {
            res.status(400).json({ success: false, error: "Blog ID is required" });
            return;
        }

        await db.collection("blogs").doc(id as string).delete();

        logger.info(`Blog deleted: ${id}`);

        res.status(200).json({ success: true, message: "Blog deleted successfully" });
    } catch (error) {
        logger.error("Error deleting blog:", error);
        res.status(500).json({ success: false, error: "Failed to delete blog" });
    }
});

// ============================================
// FIRESTORE TRIGGERS (Temporarily Disabled)
// ============================================
// These triggers require Eventarc permissions to propagate.
// Re-enable after running: firebase deploy --only functions
// and granting the Eventarc Event Receiver role.

/*
export const onBlogCreated = onDocumentCreated("blogs/{blogId}", async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        logger.error("No data associated with the event");
        return;
    }

    const blogData = snapshot.data() as BlogData;
    const blogId = event.params.blogId;

    logger.info(`New blog created: ${blogId} - ${blogData.title}`);

    // Ensure slug is unique
    const slugQuery = await db.collection("blogs")
        .where("slug", "==", blogData.slug)
        .get();

    if (slugQuery.size > 1) {
        const newSlug = `${blogData.slug}-${blogId.slice(0, 6)}`;
        await snapshot.ref.update({ slug: newSlug });
        logger.info(`Slug conflict resolved: ${blogData.slug} -> ${newSlug}`);
    }

    if (!blogData.excerpt && blogData.content) {
        const excerpt = blogData.content.slice(0, 100).replace(/<[^>]*>/g, "");
        await snapshot.ref.update({ excerpt });
    }

    logger.info(`Blog stats - Title: ${blogData.title}, Status: ${blogData.status}, Categories: ${blogData.category?.join(", ")}`);
});

export const onBlogUpdated = onDocumentUpdated("blogs/{blogId}", async (event) => {
    const beforeData = event.data?.before.data() as BlogData;
    const afterData = event.data?.after.data() as BlogData;

    if (!beforeData || !afterData) {
        return;
    }

    const blogId = event.params.blogId;

    if (beforeData.status !== "published" && afterData.status === "published") {
        logger.info(`Blog published: ${blogId} - ${afterData.title}`);
        if (!afterData.publishedAt) {
            await event.data?.after.ref.update({
                publishedAt: admin.firestore.Timestamp.now(),
            });
        }
    }

    if (beforeData.content !== afterData.content) {
        const wordCount = afterData.content.split(/\s+/).length;
        const newReadingTime = Math.max(1, Math.ceil(wordCount / 200));
        if (newReadingTime !== afterData.readingTime) {
            await event.data?.after.ref.update({
                readingTime: newReadingTime,
            });
            logger.info(`Reading time updated for ${blogId}: ${newReadingTime} min`);
        }
    }
});
*/

/**
 * Get blog statistics
 * GET /api/stats
 */
export const getStats = onRequest({ cors: true }, async (req, res) => {
    try {
        const blogsSnapshot = await db.collection("blogs").get();

        let totalBlogs = 0;
        let publishedBlogs = 0;
        let draftBlogs = 0;
        let totalViews = 0;

        blogsSnapshot.docs.forEach((doc) => {
            const data = doc.data() as BlogData;
            totalBlogs++;
            if (data.status === "published") publishedBlogs++;
            if (data.status === "draft") draftBlogs++;
            totalViews += data.metrics?.views || 0;
        });

        res.status(200).json({
            success: true,
            data: {
                totalBlogs,
                publishedBlogs,
                draftBlogs,
                totalViews,
            },
        });
    } catch (error) {
        logger.error("Error fetching stats:", error);
        res.status(500).json({ success: false, error: "Failed to fetch stats" });
    }
});
