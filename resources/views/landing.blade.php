<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FitCore Gym Management</title>
    @vite(['resources/css/app.css'])
    <style>
        .hero-bg {
            background-image: url('/images/landing%20page%202.jpg');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
        }
    </style>
</head>
<body class="bg-gray-50">
    <!-- Hero Section -->
    <section class="hero-bg relative h-screen">
        <div class="absolute inset-0 bg-gradient-to-r from-indigo-900/70 to-indigo-600/50"></div>
        <div class="relative z-10 flex h-full flex-col items-center justify-center text-center px-4">
            <h1 class="text-5xl font-extrabold text-white mb-4 drop-shadow-lg">
                Empower Your Fitness Journey
            </h1>
            <p class="text-lg text-white mb-8 max-w-2xl">
                Manage memberships, schedule classes, track workouts, and keep an eye on security—all in one sleek, modern platform.
            </p>
            <div class="flex gap-4">
                <a href="{{ route('login') }}" class="inline-block bg-white text-indigo-700 font-semibold py-3 px-6 rounded-md hover:bg-gray-100 transition-colors shadow-md">
                    Login
                </a>
                <a href="{{ route('register') }}" class="inline-block bg-indigo-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-indigo-600 transition-colors shadow-md">
                    Get Started
                </a>
            </div>
        </div>
    </section>

    <!-- Feature Highlights -->
    <section class="py-16 bg-white">
        <div class="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8">
            <div class="text-center">
                <svg class="mx-auto h-12 w-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4z"></path></svg>
                <h3 class="mt-4 text-xl font-semibold text-gray-800">Member Management</h3>
                <p class="mt-2 text-gray-600">Track memberships, payments, and attendance in real‑time.</p>
            </div>
            <div class="text-center">
                <svg class="mx-auto h-12 w-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-3-3v6"></path></svg>
                <h3 class="mt-4 text-xl font-semibold text-gray-800">Class Scheduling</h3>
                <p class="mt-2 text-gray-600">Create, edit, and publish class calendars for trainers and members.</p>
            </div>
            <div class="text-center">
                <svg class="mx-auto h-12 w-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 17l-5-5m0 0l5-5m-5 5h12"></path></svg>
                <h3 class="mt-4 text-xl font-semibold text-gray-800">Security &amp; Auditing</h3>
                <p class="mt-2 text-gray-600">Built‑in fraud detection and immutable audit logs keep your data safe.</p>
            </div>
        </div>
    </section>
</body>
</html>
