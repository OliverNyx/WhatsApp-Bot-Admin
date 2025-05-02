"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TermsOfService() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#111]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-[#111] border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-screen-xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Link href="/">
              <div className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#25D366" className="h-5 w-5">
                  <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.95 15.18C16.76 15.74 15.92 16.23 15.27 16.36C14.8 16.45 14.18 16.53 12.03 15.75C9.3 14.76 7.63 12.09 7.5 11.89C7.38 11.7 6.5 10.53 6.5 9.31C6.5 8.1 7.13 7.5 7.36 7.25C7.56 7.04 7.84 6.95 8.11 6.95C8.22 6.95 8.31 6.96 8.4 6.96C8.63 6.97 8.74 6.99 8.9 7.38C9.09 7.87 9.58 9.1 9.64 9.23C9.69 9.36 9.75 9.54 9.67 9.71C9.6 9.89 9.54 9.97 9.41 10.12C9.28 10.27 9.15 10.39 9.02 10.55C8.9 10.69 8.76 10.84 8.91 11.11C9.05 11.37 9.57 12.23 10.35 12.93C11.34 13.82 12.14 14.09 12.44 14.22C12.67 14.31 12.94 14.29 13.1 14.13C13.3 13.92 13.55 13.56 13.8 13.2C13.98 12.94 14.21 12.9 14.46 12.99C14.71 13.07 15.92 13.67 16.19 13.8C16.46 13.94 16.63 14 16.69 14.11C16.76 14.23 16.76 14.73 16.95 15.18Z"/>
                </svg>
                <span className="font-bold text-[#075E54] dark:text-[#25D366] text-lg">WhatsApp Bot</span>
              </div>
            </Link>
          </div>
          <div>
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-1">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </header>
      
      <main className="flex-1 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="prose dark:prose-invert max-w-none">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Terms of Service</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-4">Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">1. Introduction</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Welcome to WhatsApp Bot ("we," "our," or "us"). By accessing or using our WhatsApp Bot service ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of the terms, you do not have permission to access the Service.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">2. Communications</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                By creating an account on our service, you agree to receive communications from us, including via WhatsApp, email, or other methods. You can opt out of non-essential communications.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">3. Subscriptions</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Some parts of the Service may be billed on a subscription basis. You will be billed in advance on a recurring basis, depending on the type of subscription plan you select.
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                At the end of each billing period, your subscription will automatically renew under the same conditions unless you cancel it or we cancel it.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">4. Content</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Our Service allows you to upload, link, store, share and otherwise make available certain information, text, graphics, or other material ("Content").
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                You are responsible for the Content that you upload through the Service, including its legality, reliability, and appropriateness.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">5. Prohibited Uses</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                You may use our Service only for lawful purposes and in accordance with these Terms. You agree not to use the Service:
              </p>
              <ul className="list-disc pl-6 text-gray-600 dark:text-gray-300 mb-4">
                <li>In any way that violates any applicable law or regulation.</li>
                <li>To transmit, or procure the sending of, any advertising or promotional material, including any "junk mail," "chain letter," "spam," or any other similar solicitation.</li>
                <li>To impersonate or attempt to impersonate the Company, a Company employee, another user, or any other person or entity.</li>
                <li>To engage in any other conduct that restricts or inhibits anyone's use or enjoyment of the Service, or which, as determined by us, may harm the Company or users of the Service or expose them to liability.</li>
              </ul>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">6. Termination</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">7. Limitation of Liability</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                In no event shall we be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">8. Changes</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will provide notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">9. Contact Us</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                If you have any questions about these Terms, please contact us at contact@whatsappbot.com.
              </p>
            </section>
          </div>
        </div>
      </main>
      
      <footer className="border-t border-gray-100 dark:border-gray-800 py-6 bg-white dark:bg-gray-900">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              &copy; {new Date().getFullYear()} WhatsApp Bot Admin. All rights reserved.
            </p>
            <div className="flex gap-4">
              <Link href="/terms" className="text-xs text-[#25D366] font-medium">
                Terms of Service
              </Link>
              <Link href="/privacy" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
} 