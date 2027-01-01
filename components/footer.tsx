import Link from "next/link"
import { Logo } from "@/components/logo"

export function Footer() {
    const currentYear = new Date().getFullYear()

    return (
        <footer className="bg-gray-900 text-gray-300 mt-16">
            {/* Main Footer */}
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
                    {/* Brand */}
                    <div className="col-span-2 md:col-span-1">
                        <div className="mb-4">
                            <Logo textClassName="text-white group-hover:text-gray-200" />
                        </div>
                        <p className="text-sm text-gray-400 leading-relaxed">
                            India's digital marketplace for software, templates, courses, and more.
                        </p>
                        <div className="flex flex-col gap-2 mt-4">
                            <div className="flex items-center gap-3">
                                <a
                                    href="https://www.facebook.com/GrabNextofficial"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Facebook"
                                    className="h-9 w-9 rounded-lg bg-gray-800 flex items-center justify-center hover:bg-blue-600 transition-colors text-white shadow-md hover:scale-105"
                                >
                                    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                    </svg>
                                </a>
                                <a
                                    href="https://www.instagram.com/grabnextofficial/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Instagram"
                                    className="h-9 w-9 rounded-lg bg-gray-800 flex items-center justify-center hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-600 transition-all text-white shadow-md hover:scale-105"
                                >
                                    <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                                    </svg>
                                </a>
                                <Link
                                    href="/support"
                                    aria-label="AI Support Chat"
                                    className="h-9 w-9 rounded-lg bg-gray-800 flex items-center justify-center hover:bg-indigo-600 transition-colors text-white shadow-md hover:scale-105"
                                >
                                    <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 8V4H8" />
                                        <rect width="16" height="12" x="4" y="8" rx="2" />
                                        <path d="M2 14h2" />
                                        <path d="M20 14h2" />
                                        <path d="M15 13v2" />
                                        <path d="M9 13v2" />
                                    </svg>
                                </Link>
                            </div>
                            <Link
                                href="/support"
                                className="text-xs text-gray-400 hover:text-indigo-400 transition-colors flex items-center gap-1.5 font-medium mt-1"
                            >
                                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span>24/7 AI Support Chat</span>
                            </Link>
                        </div>
                    </div>

                    {/* Shop */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">Shop</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/products" className="hover:text-white transition-colors">All Products</Link></li>
                            <li><Link href="/categories" className="hover:text-white transition-colors">Categories</Link></li>
                            <li><Link href="/products?sort=popular" className="hover:text-white transition-colors">Best Sellers</Link></li>
                            <li><Link href="/products?sort=newest" className="hover:text-white transition-colors">New Arrivals</Link></li>
                        </ul>
                    </div>

                    {/* Landing Pages & Masterclasses */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">Landing Pages & Programs</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/masterclass" className="hover:text-amber-400 text-amber-300 font-medium transition-colors flex items-center gap-1">
                                    <span>🔥 Masterclass (₹49)</span>
                                </Link>
                            </li>
                            <li><Link href="/claude-skills" className="hover:text-white transition-colors">Claude Skills Bundle</Link></li>
                            <li><Link href="/editing" className="hover:text-white transition-colors">Video Editing Pack</Link></li>
                            <li><Link href="/software" className="hover:text-white transition-colors">Software Bundles</Link></li>
                            <li><Link href="/products" className="hover:text-white transition-colors">Special Offers</Link></li>
                        </ul>
                    </div>

                    {/* Account */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">Account</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/dashboard" className="hover:text-white transition-colors">My Dashboard</Link></li>
                            <li><Link href="/dashboard?tab=orders" className="hover:text-white transition-colors">My Orders</Link></li>
                            <li><Link href="/dashboard?tab=downloads" className="hover:text-white transition-colors">Downloads</Link></li>
                            <li><Link href="/auth/login" className="hover:text-white transition-colors">Sign In</Link></li>
                        </ul>
                    </div>

                    {/* Help */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">Help & Info</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/blog" className="hover:text-purple-300 text-purple-400 font-medium transition-colors flex items-center gap-1">
                                    <span>📚 Digital Guides & Blog</span>
                                </Link>
                            </li>
                            <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
                            <li><Link href="/support" className="hover:text-emerald-400 text-emerald-300 font-medium transition-colors">AI Support Chat</Link></li>
                            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                            <li><Link href="/refund" className="hover:text-white transition-colors">Refund Policy</Link></li>
                            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-gray-800">
                <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-500">
                    <p>© {currentYear} Grabnext. All rights reserved.</p>
                    <div className="flex gap-4">
                        <Link href="/privacy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
                        <Link href="/refund" className="hover:text-gray-300 transition-colors">Refund Policy</Link>
                    </div>
                    <p>Payments secured by XPay 🔒</p>
                </div>
            </div>
        </footer>
    )
}
