import {
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    DocumentSnapshot,
    Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import { Blog, Category, PaginatedResponse, BlogStatus } from '../types';

const BLOGS_COLLECTION = 'blogs';
const CATEGORIES_COLLECTION = 'categories';

// Convert Firestore timestamps to Dates
function convertTimestamps(data: Record<string, unknown>): Record<string, unknown> {
    const converted = { ...data };
    Object.keys(converted).forEach((key) => {
        if (converted[key] instanceof Timestamp) {
            converted[key] = (converted[key] as Timestamp).toDate();
        }
    });
    return converted;
}

// Blog Services
export async function getBlogBySlug(slug: string): Promise<Blog | null> {
    const q = query(
        collection(db, BLOGS_COLLECTION),
        where('slug', '==', slug),
        where('status', '==', 'published'),
        limit(1)
    );

    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    return { id: doc.id, ...convertTimestamps(doc.data()) } as Blog;
}

export async function getBlogById(id: string): Promise<Blog | null> {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...convertTimestamps(docSnap.data()) } as Blog;
}

export async function getPublishedBlogs(
    pageSize = 10,
    lastDoc?: DocumentSnapshot
): Promise<PaginatedResponse<Blog>> {
    let q = query(
        collection(db, BLOGS_COLLECTION),
        where('status', '==', 'published'),
        orderBy('publishedAt', 'desc'),
        limit(pageSize + 1)
    );

    if (lastDoc) {
        q = query(q, startAfter(lastDoc));
    }

    const snapshot = await getDocs(q);
    const blogs = snapshot.docs.slice(0, pageSize).map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];

    return {
        items: blogs,
        total: blogs.length,
        page: 1,
        pageSize,
        hasMore: snapshot.docs.length > pageSize,
    };
}

export async function getBlogsByCategory(
    categorySlug: string,
    pageSize = 10
): Promise<Blog[]> {
    const q = query(
        collection(db, BLOGS_COLLECTION),
        where('category', 'array-contains', categorySlug),
        where('status', '==', 'published'),
        orderBy('publishedAt', 'desc'),
        limit(pageSize)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];
}

export async function getFeaturedBlogs(count = 5): Promise<Blog[]> {
    const q = query(
        collection(db, BLOGS_COLLECTION),
        where('featured', '==', true),
        where('status', '==', 'published'),
        orderBy('publishedAt', 'desc'),
        limit(count)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];
}

export async function getHotTopicBlogs(count = 5): Promise<Blog[]> {
    const q = query(
        collection(db, BLOGS_COLLECTION),
        where('hotTopic', '==', true),
        where('status', '==', 'published'),
        orderBy('publishedAt', 'desc'),
        limit(count)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];
}

export async function getRelatedBlogs(blog: Blog, count = 4): Promise<Blog[]> {
    const q = query(
        collection(db, BLOGS_COLLECTION),
        where('category', 'array-contains-any', blog.category.slice(0, 3)),
        where('status', '==', 'published'),
        where('id', '!=', blog.id),
        orderBy('publishedAt', 'desc'),
        limit(count)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];
}

export async function searchBlogs(searchQuery: string): Promise<Blog[]> {
    // Basic search - for production, use Algolia or similar
    const q = query(
        collection(db, BLOGS_COLLECTION),
        where('status', '==', 'published'),
        orderBy('publishedAt', 'desc'),
        limit(50)
    );

    const snapshot = await getDocs(q);
    const blogs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];

    const lowerQuery = searchQuery.toLowerCase();
    return blogs.filter(
        (blog) =>
            blog.title.toLowerCase().includes(lowerQuery) ||
            blog.summary.toLowerCase().includes(lowerQuery) ||
            blog.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
    );
}

// Admin Blog Services
export async function createBlog(blogData: Omit<Blog, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, BLOGS_COLLECTION), {
        ...blogData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });
    return docRef.id;
}

export async function updateBlog(id: string, blogData: Partial<Blog>): Promise<void> {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    await updateDoc(docRef, {
        ...blogData,
        updatedAt: Timestamp.now(),
    });
}

export async function deleteBlog(id: string): Promise<void> {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    await deleteDoc(docRef);
}

export async function getAllBlogs(status?: BlogStatus): Promise<Blog[]> {
    let q = query(
        collection(db, BLOGS_COLLECTION),
        orderBy('updatedAt', 'desc')
    );

    if (status) {
        q = query(q, where('status', '==', status));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
    })) as Blog[];
}

// Category Services
export async function getAllCategories(): Promise<Category[]> {
    const q = query(
        collection(db, CATEGORIES_COLLECTION),
        orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    })) as Category[];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
    const q = query(
        collection(db, CATEGORIES_COLLECTION),
        where('slug', '==', slug),
        limit(1)
    );

    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;

    const docData = snapshot.docs[0];
    return { id: docData.id, ...docData.data() } as Category;
}

// Increment view count
export async function incrementBlogViews(id: string): Promise<void> {
    const docRef = doc(db, BLOGS_COLLECTION, id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const currentViews = docSnap.data().metrics?.views || 0;
        await updateDoc(docRef, {
            'metrics.views': currentViews + 1,
        });
    }
}
