'use client';

import { Link2 } from 'lucide-react';

interface CopyLinkButtonProps {
    url: string;
}

export default function CopyLinkButton({ url }: CopyLinkButtonProps) {
    const handleCopy = () => {
        navigator.clipboard.writeText(url);
    };

    return (
        <button
            onClick={handleCopy}
            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-green-100 dark:hover:bg-green-900/30 hover:text-green-600 transition-colors"
            title="Copy link"
        >
            <Link2 className="w-5 h-5" />
        </button>
    );
}
