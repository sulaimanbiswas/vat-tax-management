// import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Button } from "@/components/ui/button";
import {
  Stethoscope,
  Users,
  Calendar,
  FileText,
  BarChart3,
  Shield,
  Sparkles,
  ArrowRight,
  Check,
} from "lucide-react";
import Link from "next/link";

const Page = () => {
  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800 max">
      {/* Navigation */}
      <nav className="border-b bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container px-4 py-4 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-8 h-8 text-green-600" />
            <span className="text-2xl font-bold bg-linear-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
              HomeoFlow
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="#features"
              className="text-gray-600 dark:text-gray-300 hover:text-green-600 transition"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-gray-600 dark:text-gray-300 hover:text-green-600 transition"
            >
              Pricing
            </a>
            <a
              href="#contact"
              className="text-gray-600 dark:text-gray-300 hover:text-green-600 transition"
            >
              Contact
            </a>
            {/* <AnimatedThemeToggler mode="switch" /> */}
            <Link href="/login">
              <Button className="bg-green-600 hover:bg-green-700">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container max-w-7xl mx-auto px-4 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-block">
              <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-2 rounded-full text-sm font-medium">
                ✨ Modern Homeopathy Practice Management
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Transform Your{" "}
              <span className="bg-linear-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                Homeopathy Practice
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Streamline patient management, appointments, prescriptions, and
              billing in one intelligent platform designed for homeopaths.
            </p>
            <div className="flex gap-4">
              <Button
                size="lg"
                className="bg-green-600 hover:bg-green-700 group"
              >
                Start Free Trial
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition" />
              </Button>
              <Button size="lg" variant="outline">
                Watch Demo
              </Button>
            </div>
            <div className="flex items-center gap-8 pt-4">
              <div>
                <div className="text-3xl font-bold text-green-600">10K+</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Active Practitioners
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">500K+</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Patients Managed
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">99.9%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Uptime
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-linear-to-r from-green-400 to-teal-400 rounded-3xl blur-3xl opacity-20"></div>
            <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 border border-gray-200 dark:border-gray-700">
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <Calendar className="w-6 h-6 text-green-600" />
                  <div>
                    <div className="font-semibold">
                      Today&lsquo;s Appointments
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      12 patients scheduled
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <Users className="w-6 h-6 text-blue-600" />
                  <div>
                    <div className="font-semibold">Active Patients</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      248 in your database
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                  <FileText className="w-6 h-6 text-purple-600" />
                  <div>
                    <div className="font-semibold">Prescriptions</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      8 ready to review
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white dark:bg-gray-800 py-20">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Everything You Need in{" "}
              <span className="text-green-600">One Platform</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Comprehensive tools designed specifically for homeopathy
              practitioners
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition hover:shadow-xl group">
              <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition">
                <Users className="w-7 h-7 text-green-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Patient Management</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Complete patient records, medical history, case taking forms,
                and follow-up tracking all in one place.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-green-600" />
                  Digital case sheets
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-green-600" />
                  Medical history tracking
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-green-600" />
                  Family history records
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition hover:shadow-xl group">
              <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition">
                <Calendar className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Smart Scheduling</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Intelligent appointment booking with automated reminders and
                conflict detection.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-blue-600" />
                  Online booking portal
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-blue-600" />
                  SMS & email reminders
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-blue-600" />
                  Recurring appointments
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-purple-500 transition hover:shadow-xl group">
              <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition">
                <FileText className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Digital Prescriptions</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Create, manage, and track prescriptions with integrated remedy
                database.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-purple-600" />
                  10,000+ remedy database
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-purple-600" />
                  E-prescription templates
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-purple-600" />
                  Dosage tracking
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-teal-500 transition hover:shadow-xl group">
              <div className="w-14 h-14 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition">
                <BarChart3 className="w-7 h-7 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Analytics & Reports</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Comprehensive insights into your practice with detailed
                analytics and custom reports.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-teal-600" />
                  Revenue tracking
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-teal-600" />
                  Patient demographics
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-teal-600" />
                  Treatment outcomes
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-orange-500 transition hover:shadow-xl group">
              <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition">
                <Shield className="w-7 h-7 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure & Compliant</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                HIPAA-compliant data storage with bank-level encryption and
                security.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-orange-600" />
                  End-to-end encryption
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-orange-600" />
                  HIPAA compliance
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-orange-600" />
                  Regular backups
                </li>
              </ul>
            </div>

            <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-pink-500 transition hover:shadow-xl group">
              <div className="w-14 h-14 bg-pink-100 dark:bg-pink-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition">
                <Sparkles className="w-7 h-7 text-pink-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">AI-Powered Insights</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Intelligent suggestions for remedies based on symptoms and
                patient history.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-pink-600" />
                  Symptom analysis
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-pink-600" />
                  Remedy recommendations
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Check className="w-4 h-4 text-pink-600" />
                  Treatment patterns
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-linear-to-b from-white to-green-50 dark:from-gray-800 dark:to-gray-900">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Get Started in{" "}
              <span className="text-green-600">3 Simple Steps</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Setting up your practice management system has never been easier
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="relative">
              <div className="text-center">
                <div className="w-20 h-20 bg-linear-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg">
                  1
                </div>
                <h3 className="text-2xl font-bold mb-3">Sign Up</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Create your account in under 2 minutes. No credit card
                  required for trial.
                </p>
              </div>
              <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-linear-to-r from-green-500 to-teal-500 -translate-x-1/2"></div>
            </div>

            <div className="relative">
              <div className="text-center">
                <div className="w-20 h-20 bg-linear-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg">
                  2
                </div>
                <h3 className="text-2xl font-bold mb-3">Customize</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Set up your clinic details, preferences, and import existing
                  patient data.
                </p>
              </div>
              <div className="hidden md:block absolute top-10 left-full w-full h-0.5 bg-linear-to-r from-green-500 to-teal-500 -translate-x-1/2"></div>
            </div>

            <div className="relative">
              <div className="text-center">
                <div className="w-20 h-20 bg-linear-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg">
                  3
                </div>
                <h3 className="text-2xl font-bold mb-3">Start Practicing</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Begin managing appointments, patients, and prescriptions
                  instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Loved by{" "}
              <span className="text-green-600">Homeopaths Worldwide</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              See what our users have to say
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-linear-to-br from-green-50 to-teal-50 dark:from-gray-700 dark:to-gray-800 border border-gray-200 dark:border-gray-600">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-xl">
                    ★
                  </span>
                ))}
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                HomeoFlow has transformed my practice. The patient management
                system is intuitive and the AI recommendations are incredibly
                helpful!
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  DR
                </div>
                <div>
                  <div className="font-semibold">Dr. Rajesh Kumar</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Mumbai, India
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-linear-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-800 border border-gray-200 dark:border-gray-600">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-xl">
                    ★
                  </span>
                ))}
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                The appointment scheduling and reminder system has reduced
                no-shows by 80%. My patients love the convenience!
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  DS
                </div>
                <div>
                  <div className="font-semibold">Dr. Sarah Thompson</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    London, UK
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-linear-to-br from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-800 border border-gray-200 dark:border-gray-600">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-xl">
                    ★
                  </span>
                ))}
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                Best investment for my clinic. The analytics help me understand
                my practice better and make data-driven decisions.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  AP
                </div>
                <div>
                  <div className="font-semibold">Dr. Anita Patel</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Toronto, Canada
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        id="pricing"
        className="py-20 bg-linear-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800"
      >
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Simple, Transparent{" "}
              <span className="text-green-600">Pricing</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Choose the plan that fits your practice
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Starter Plan */}
            <div className="p-8 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-xl transition">
              <h3 className="text-2xl font-bold mb-2">Starter</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Perfect for solo practitioners
              </p>
              <div className="mb-6">
                <span className="text-5xl font-bold">$29</span>
                <span className="text-gray-600 dark:text-gray-400">/month</span>
              </div>
              <Button className="w-full mb-6" variant="outline">
                Start Free Trial
              </Button>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Up to 100 patients
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Digital prescriptions
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Appointment scheduling
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Basic reports
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Email support
                  </span>
                </li>
              </ul>
            </div>

            {/* Professional Plan */}
            <div className="p-8 rounded-2xl border-2 border-green-500 bg-linear-to-br from-green-50 to-teal-50 dark:from-gray-700 dark:to-gray-800 hover:shadow-2xl transition relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold mb-2">Professional</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                For growing practices
              </p>
              <div className="mb-6">
                <span className="text-5xl font-bold">$79</span>
                <span className="text-gray-600 dark:text-gray-400">/month</span>
              </div>
              <Button className="w-full mb-6 bg-green-600 hover:bg-green-700">
                Start Free Trial
              </Button>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Unlimited patients
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    AI-powered recommendations
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Advanced analytics
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    SMS & email reminders
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Online booking portal
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Priority support
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Multi-device access
                  </span>
                </li>
              </ul>
            </div>

            {/* Enterprise Plan */}
            <div className="p-8 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-xl transition">
              <h3 className="text-2xl font-bold mb-2">Enterprise</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                For clinics & hospitals
              </p>
              <div className="mb-6">
                <span className="text-5xl font-bold">$199</span>
                <span className="text-gray-600 dark:text-gray-400">/month</span>
              </div>
              <Button className="w-full mb-6" variant="outline">
                Contact Sales
              </Button>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Everything in Professional
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Multi-practitioner support
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Custom integrations
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Dedicated account manager
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    Custom branding
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    API access
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    24/7 phone support
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300">
                    On-premise deployment
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 dark:text-gray-400">
              All plans include a{" "}
              <span className="font-semibold text-green-600">
                14-day free trial
              </span>
              . No credit card required.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container  mx-auto px-4 max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Frequently Asked <span className="text-green-600">Questions</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Everything you need to know about HomeoFlow
            </p>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition">
              <h3 className="text-xl font-semibold mb-3">
                Is my patient data secure?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Absolutely. We use bank-levelencryption (AES-256) and are fully
                HIPAA compliant. Your data is encrypted both in transit and at
                rest, with regular security audits and automatic backups.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition">
              <h3 className="text-xl font-semibold mb-3">
                Can I import my existing patient data?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Yes! We support data import from Excel, CSV, and most popular
                clinic management systems. Our team will help you migrate your
                data seamlessly during onboarding.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition">
              <h3 className="text-xl font-semibold mb-3">
                Do I need to install any software?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                No installation needed! HomeoFlow is a cloud-based solution
                accessible from any device with a web browser. We also offer
                mobile apps for iOS and Android.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition">
              <h3 className="text-xl font-semibold mb-3">
                What happens after the free trial?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                After your 14-day trial, you can choose to upgrade to a paid
                plan. If you don&lsquo;t upgrade, your account will be paused
                but your data will be safely stored for 90 days.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition">
              <h3 className="text-xl font-semibold mb-3">
                Can I cancel anytime?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Yes, you can cancel your subscription at any time with no
                penalties. You&lsquo;ll continue to have access until the end of
                your billing period, and you can export all your data.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition">
              <h3 className="text-xl font-semibold mb-3">
                Do you offer training and support?
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Absolutely! We provide comprehensive onboarding, video
                tutorials, documentation, and email support for all plans.
                Professional and Enterprise plans get priority and phone
                support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-linear-to-r from-green-600 to-teal-600 text-white">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold mb-2">10,000+</div>
              <div className="text-green-100">Active Practitioners</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">500K+</div>
              <div className="text-green-100">Patients Managed</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">2M+</div>
              <div className="text-green-100">Appointments Booked</div>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2">99.9%</div>
              <div className="text-green-100">Uptime Guarantee</div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Integrates With Your{" "}
              <span className="text-green-600">Favorite Tools</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Connect HomeoFlow with tools you already use
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[
              "Google Calendar",
              "Stripe",
              "PayPal",
              "Twilio",
              "Gmail",
              "Slack",
              "WhatsApp",
              "Zoom",
              "Microsoft Teams",
              "QuickBooks",
              "Wave",
              "Square",
            ].map((tool, i) => (
              <div
                key={i}
                className="p-6 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-green-500 transition hover:shadow-lg flex items-center justify-center text-center"
              >
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {tool}
                </span>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Don&lsquo;t see your tool? We&lsquo;re constantly adding new
              integrations.
            </p>
            <Button variant="outline">Request Integration</Button>
          </div>
        </div>
      </section>

      {/* Blog/Resources Section */}
      <section className="py-20 bg-linear-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Latest Resources & <span className="text-green-600">Tips</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Learn from homeopathy experts and industry leaders
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "10 Ways to Improve Patient Retention",
                category: "Practice Management",
                date: "Jul 15, 2026",
                image: "bg-green-500",
              },
              {
                title: "Digital Transformation in Homeopathy",
                category: "Technology",
                date: "Jul 12, 2026",
                image: "bg-blue-500",
              },
              {
                title: "Complete Guide to Case Taking",
                category: "Clinical",
                date: "Jul 10, 2026",
                image: "bg-purple-500",
              },
            ].map((article, i) => (
              <div
                key={i}
                className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition group cursor-pointer"
              >
                <div
                  className={`h-48 ${article.image} opacity-90 group-hover:opacity-100 transition`}
                ></div>
                <div className="p-6">
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                    {article.category}
                  </span>
                  <h3 className="text-xl font-bold mt-2 mb-3 group-hover:text-green-600 transition">
                    {article.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {article.date}
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-600 dark:text-gray-400 group-hover:text-green-600 transition" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button className="bg-green-600 hover:bg-green-700">
              View All Resources
            </Button>
          </div>
        </div>
      </section>

      {/* Comparison Table Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Why Choose <span className="text-green-600">HomeoFlow?</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              See how we compare to other solutions
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                  <th className="text-left py-4 px-6 font-bold">Feature</th>
                  <th className="text-center py-4 px-6 font-bold">
                    <div className="flex items-center justify-center gap-2">
                      <Stethoscope className="w-5 h-5 text-green-600" />
                      HomeoFlow
                    </div>
                  </th>
                  <th className="text-center py-4 px-6 font-bold">
                    Competitor A
                  </th>
                  <th className="text-center py-4 px-6 font-bold">
                    Competitor B
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">Patient Management</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">AI Recommendations</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <span className="text-gray-400">✕</span>
                  </td>
                  <td className="text-center py-4 px-6">
                    <span className="text-gray-400">✕</span>
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">Appointment Scheduling</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">Digital Prescriptions</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-gray-400 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">Analytics & Reports</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">Online Booking Portal</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <span className="text-gray-400">✕</span>
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">Mobile App</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-gray-400 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">SMS & Email Reminders</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <span className="text-gray-400">✕</span>
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">HIPAA Compliant</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700 hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6">24/7 Support</td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                  <td className="text-center py-4 px-6">
                    <span className="text-gray-400">✕</span>
                  </td>
                  <td className="text-center py-4 px-6">
                    <Check className="w-5 h-5 text-green-600 mx-auto" />
                  </td>
                </tr>
                <tr className="hover:bg-green-50 dark:hover:bg-gray-700/50 transition">
                  <td className="py-4 px-6 font-semibold">Starting Price</td>
                  <td className="text-center py-4 px-6 font-bold text-green-600">
                    $29/mo
                  </td>
                  <td className="text-center py-4 px-6">$49/mo</td>
                  <td className="text-center py-4 px-6">$99/mo</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Security & Compliance Section */}
      <section className="py-20 bg-linear-to-r from-blue-600 to-blue-700 text-white">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">
                Enterprise-Grade <span className="text-blue-200">Security</span>
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Your patient data is protected with industry-leading security
                measures and compliance standards.
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <Shield className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">
                      End-to-End Encryption
                    </h3>
                    <p className="text-blue-100 text-sm">
                      AES-256 encryption for all data in transit and at rest
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Shield className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">HIPAA Compliant</h3>
                    <p className="text-blue-100 text-sm">
                      Full compliance with Healthcare Insurance Portability and
                      Accountability Act
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Shield className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">Regular Audits</h3>
                    <p className="text-blue-100 text-sm">
                      Third-party security audits and penetration testing
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Shield className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">Automatic Backups</h3>
                    <p className="text-blue-100 text-sm">
                      Daily automated backups with 30-day retention
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-blue-700/50 rounded-2xl p-8 border border-blue-500/50">
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-4xl font-bold mb-2">99.9%</div>
                  <div className="text-blue-200">Uptime SLA</div>
                </div>
                <div className="border-t border-blue-500/50 pt-6">
                  <h4 className="font-semibold mb-4">
                    Compliance Certifications
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-blue-200" />
                      <span>HIPAA</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-blue-200" />
                      <span>GDPR</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-blue-200" />
                      <span>SOC 2 Type II</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-blue-200" />
                      <span>ISO 27001</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-linear-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="max-w-3xl mx-auto bg-linear-to-br from-green-600 to-teal-600 rounded-3xl p-12 text-white text-center shadow-2xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Transform Your Practice?
            </h2>
            <p className="text-xl text-green-100 mb-8">
              Join thousands of homeopaths already using HomeoFlow to streamline
              their practice and improve patient care.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-white text-green-600 hover:bg-green-50 font-semibold"
              >
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Schedule Demo
              </Button>
            </div>
            <p className="text-green-100 text-sm mt-6">
              No credit card required • 14-day free trial • Cancel anytime
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">
              Stay Updated with Homeopathy Tips
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Get weekly insights, practice management tips, and exclusive
              updates delivered to your inbox.
            </p>
            <div className="flex gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:border-green-500"
              />
              <Button className="bg-green-600 hover:bg-green-700">
                Subscribe
              </Button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              We respect your privacy. Unsubscribe at any time.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-16">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-5 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Stethoscope className="w-6 h-6 text-green-500" />
                <span className="text-xl font-bold text-white">HomeoFlow</span>
              </div>
              <p className="text-sm text-gray-400">
                Modern practice management for homeopathy practitioners
                worldwide.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#features"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#pricing"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Pricing
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Security
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Roadmap
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Updates
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Careers
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Press
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Partners
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Resources</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    API Docs
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Video Tutorials
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Community
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Cookie Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Disclaimer
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-green-500 transition"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h4 className="font-semibold text-white mb-4">
                  Download Our App
                </h4>
                <div className="flex gap-4">
                  <button className="bg-gray-800 hover:bg-gray-700 transition px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                    <span>📱</span>
                    App Store
                  </button>
                  <button className="bg-gray-800 hover:bg-gray-700 transition px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
                    <span>🤖</span>
                    Play Store
                  </button>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-4">Follow Us</h4>
                <div className="flex gap-4">
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-green-600 transition rounded-full flex items-center justify-center"
                  >
                    f
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-green-600 transition rounded-full flex items-center justify-center"
                  >
                    𝕏
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-green-600 transition rounded-full flex items-center justify-center"
                  >
                    in
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 bg-gray-800 hover:bg-green-600 transition rounded-full flex items-center justify-center"
                  >
                    📷
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-gray-800">
              <p className="text-gray-400 text-sm">
                &copy; 2026 HomeoFlow. All rights reserved.
              </p>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  All Systems Operational
                </div>
                <a
                  href="#"
                  className="text-gray-400 hover:text-green-500 transition text-sm"
                >
                  Status Page
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Page;
