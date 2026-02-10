'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { List } from 'lucide-react';

interface TOCItem {
    id: string;
    text: string;
    level: number;
}

export default function TableOfContents() {
    const [headings, setHeadings] = useState<TOCItem[]>([]);
    const [activeId, setActiveId] = useState<string>('');
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
        const article = document.querySelector('article');
        if (!article) return;

        const elements = article.querySelectorAll('h2, h3');
        const items: TOCItem[] = [];

        elements.forEach((element) => {
            const id = element.id || element.textContent?.toLowerCase().replace(/\s+/g, '-') || '';
            if (id) {
                element.id = id;
                items.push({
                    id,
                    text: element.textContent || '',
                    level: parseInt(element.tagName.charAt(1)),
                });
            }
        });

        setHeadings(items);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                    }
                });
            },
            { rootMargin: '-80px 0% -80% 0%' }
        );

        headings.forEach((heading) => {
            const element = document.getElementById(heading.id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, [headings]);

    if (headings.length === 0) return null;

    const scrollToHeading = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            const offset = 100;
            const top = element.offsetTop - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden xl:block sticky top-24 w-64"
        >
            <div className="glass-card p-4">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 w-full text-left font-display font-bold text-sm mb-3"
                >
                    <List className="w-4 h-4" />
                    Table of Contents
                </button>

                {isOpen && (
                    <nav className="space-y-1">
                        {headings.map((heading) => (
                            <button
                                key={heading.id}
                                onClick={() => scrollToHeading(heading.id)}
                                className={`toc-link w-full text-left ${activeId === heading.id ? 'active' : ''
                                    } ${heading.level === 3 ? 'pl-6' : ''}`}
                            >
                                {heading.text}
                            </button>
                        ))}
                    </nav>
                )}
            </div>
        </motion.div>
    );
}
