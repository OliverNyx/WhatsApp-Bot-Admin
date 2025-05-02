"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicy() {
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
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Privacy Policy</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-4">Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">1. Introduction</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                WhatsApp Bot ("we," "our," or "us") respects the privacy of our users ("user" or "you"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our WhatsApp Bot service. Please read this privacy policy carefully. If you do not agree with the terms of this privacy policy, please do not access the service.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">2. Collection of Your Information</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We may collect information about you in a variety of ways. The information we may collect via the Service includes:
              </p>
              
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Personal Data</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Personally identifiable information, such as your name, phone number, and email address, that you voluntarily give to us when you register with the Service or when you choose to participate in various activities related to the Service.
              </p>
              
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Derivative Data</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Information our servers automatically collect when you access the Service, such as your IP address, browser type, operating system, access times, and the pages you have viewed directly before and after accessing the Service.
              </p>
              
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Data From WhatsApp</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                If you use our WhatsApp bot, we may collect and store the messages you send to our bot, along with your WhatsApp profile information as permitted by WhatsApp's platform policies.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">3. Use of Your Information</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Service to:
              </p>
              <ul className="list-disc pl-6 text-gray-600 dark:text-gray-300 mb-4">
                <li>Create and manage your account.</li>
                <li>Deliver targeted advertising, newsletters, and other information regarding promotions to you.</li>
                <li>Email you regarding your account or order.</li>
                <li>Enable user-to-user communications.</li>
                <li>Generate a personal profile about you to make future visits to the Service more personalized.</li>
                <li>Increase the efficiency and operation of the Service.</li>
                <li>Monitor and analyze usage and trends to improve your experience with the Service.</li>
                <li>Notify you of updates to the Service.</li>
                <li>Respond to product and customer service requests.</li>
              </ul>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">4. Disclosure of Your Information</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We may share information we have collected about you in certain situations. Your information may be disclosed as follows:
              </p>
              
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">By Law or to Protect Rights</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others, we may share your information as permitted or required by any applicable law, rule, or regulation.
              </p>
              
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Third-Party Service Providers</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We may share your information with third parties that perform services for us or on our behalf, including payment processing, data analysis, email delivery, hosting services, customer service, and marketing assistance.
              </p>
              
              <h3 className="text-lg font-medium mb-2 text-gray-900 dark:text-white">Marketing Communications</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                With your consent, or with an opportunity for you to withdraw consent, we may share your information with third parties for marketing purposes, as permitted by law.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">5. Security of Your Information</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
              </p>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">6. Your Rights Regarding Your Data</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                You have certain rights related to your personal information. These include:
              </p>
              <ul className="list-disc pl-6 text-gray-600 dark:text-gray-300 mb-4">
                <li>The right to access personal data we hold about you</li>
                <li>The right to require the correction of inaccurate or incomplete data</li>
                <li>The right to request the deletion or removal of your data where there is no compelling reason for its continued processing</li>
                <li>The right to restrict our processing of your data in certain circumstances</li>
                <li>The right to object to the processing of your data</li>
                <li>The right to data portability</li>
              </ul>
            </section>
            
            <section className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">7. Contact Us</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                If you have questions or comments about this Privacy Policy, please contact us at privacy@whatsappbot.com.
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
              <Link href="/terms" className="text-xs text-gray-600 dark:text-gray-400 hover:text-[#25D366]">
                Terms of Service
              </Link>
              <Link href="/privacy" className="text-xs text-[#25D366] font-medium">
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
} 