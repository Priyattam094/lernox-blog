'use client';

import { useEffect, useState, useCallback } from 'react';

export default function ReadingProgress() {
    const [progress, setProgress] = useState(0);

    const updateProgress = useCallback(() => {
        const article = document.querySelector('article');
        if (!article) return;

        const articleTop = article.offsetTop;
        const articleHeight = article.offsetHeight;
        const windowHeight = window.innerHeight;
        const scrollY = window.scrollY;

        const start = articleTop - windowHeight;
        const end = articleTop + articleHeight - windowHeight;

        if (scrollY <= start) {
            setProgress(0);
        } else if (scrollY >= end) {
            setProgress(100);
        } else {
            const currentProgress = ((scrollY - start) / (end - start)) * 100;
            setProgress(Math.min(100, Math.max(0, currentProgress)));
        }
    }, []);

    useEffect(() => {
        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();

        return () => window.removeEventListener('scroll', updateProgress);
    }, [updateProgress]);

    return (
        <div
            className="reading-progress"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Reading progress"
        />
    );
}
