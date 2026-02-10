import Link from 'next/link';
import {
    Sparkles,
    Twitter,
    Github,
    Linkedin,
    Mail,
    ArrowRight,
    Heart,
} from 'lucide-react';

const categories = [
    { name: 'AI & Machine Learning', slug: 'ai-ml' },
    { name: 'Web Development', slug: 'web-development' },
    { name: 'Cloud Computing', slug: 'cloud-computing' },
    { name: 'Cybersecurity', slug: 'cybersecurity' },
    { name: 'Data Science', slug: 'data-science' },
    { name: 'Mobile Development', slug: 'app-development' },
    { name: 'DevOps', slug: 'devops' },
    { name: 'Startups', slug: 'startups' },
];

const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
];

const socialLinks = [
    { name: 'Twitter', href: 'https://twitter.com/lernoxtech', icon: Twitter },
    { name: 'GitHub', href: 'https://github.com/lernox', icon: Github },
    { name: 'LinkedIn', href: 'https://linkedin.com/company/lernox', icon: Linkedin },
    { name: 'Email', href: 'mailto:hello@lernox.in', icon: Mail },
];

export default function Footer() {
    return (
        <footer className="relative mt-20 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
            {/* Newsletter Section */}
            <div className="container mx-auto px-4 lg:px-8 -mt-16">
                <div className="glass-card p-8 lg:p-12 bg-gradient-to-r from-brand-600 to-accent-purple relative overflow-hidden">
                    {/* Background decoration */}
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl" />
                    </div>

                    <div className="relative flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-12">
                        <div className="flex-1">
                            <h3 className="text-2xl lg:text-3xl font-display font-bold text-white mb-2">
                                Stay Ahead in Tech
                            </h3>
                            <p className="text-white/80 text-lg">
                                Get weekly insights on AI, development, and emerging technologies.
                            </p>
                        </div>

                        <form className="flex gap-3 flex-1 max-w-md">
                            <input
                                type="email"
                                placeholder="your@email.com"
                                className="flex-1 px-5 py-4 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder:text-white/60 focus:bg-white/30 focus:border-white/50 outline-none transition-all"
                            />
                            <button
                                type="submit"
                                className="px-6 py-4 bg-white text-brand-600 font-semibold rounded-xl hover:bg-white/90 hover:shadow-xl transition-all flex items-center gap-2 whitespace-nowrap"
                            >
                                Subscribe
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Main Footer Content */}
            <div className="container mx-auto px-4 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2 group mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/25">
                                <Sparkles className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xl font-display font-bold gradient-text">
                                    Lernox
                                </span>
                                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-1 tracking-wider">
                                    TECH BLOG
                                </span>
                            </div>
                        </Link>

                        <p className="text-slate-600 dark:text-slate-400 mb-6">
                            Exploring the frontiers of technology, AI, and innovation. Building
                            the future, one article at a time.
                        </p>

                        <div className="flex items-center gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-900/50 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                                    aria-label={social.name}
                                >
                                    <social.icon className="w-5 h-5" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Categories */}
                    <div>
                        <h4 className="font-display font-bold text-lg mb-4">Categories</h4>
                        <ul className="space-y-3">
                            {categories.slice(0, 6).map((category) => (
                                <li key={category.slug}>
                                    <Link
                                        href={`/category/${category.slug}`}
                                        className="text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                                    >
                                        {category.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-display font-bold text-lg mb-4">Quick Links</h4>
                        <ul className="space-y-3">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="font-display font-bold text-lg mb-4">Get in Touch</h4>
                        <div className="space-y-4 text-slate-600 dark:text-slate-400">
                            <p>
                                <strong className="text-slate-900 dark:text-white">Lernox Technologies</strong>
                                <br />
                                Private Limited
                            </p>
                            <p>
                                <a
                                    href="mailto:hello@lernox.in"
                                    className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                                >
                                    hello@lernox.in
                                </a>
                            </p>
                            <p>
                                <a
                                    href="https://lernox.in"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                                >
                                    lernox.in
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-slate-200 dark:border-slate-800">
                <div className="container mx-auto px-4 lg:px-8 py-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
                        <p>
                            © {new Date().getFullYear()} Lernox Technologies Pvt. Ltd. All rights
                            reserved.
                        </p>
                        <p className="flex items-center gap-1">
                            Made with <Heart className="w-4 h-4 text-red-500 fill-red-500" /> in
                            India
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
