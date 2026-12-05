<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title') - Gym Management</title>
    @vite(['resources/css/app.css', 'resources/css/auth.css'])
    <style>
        .auth-wrapper {
            min-height: 100vh;
            background-image: url('/images/login%20background.jpg');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .register-bg {
            background-image: url('/images/register%20form.jpg') !important;
        }
        .auth-card {
            display: flex;
            width: 100%;
            max-width: 900px;
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        .auth-hero {
            width: 50%;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            min-height: 500px;
            position: relative;
        }
        .auth-hero::after {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, rgba(79,70,229,0.5), rgba(99,102,241,0.3));
        }
        .auth-form-side {
            width: 50%;
            padding: 2.5rem;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .auth-input {
            width: 100%;
            padding: 0.65rem 1rem;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            font-size: 0.95rem;
            outline: none;
            transition: border-color 0.2s;
            margin-bottom: 0.75rem;
        }
        .auth-input:focus {
            border-color: #6366f1;
            box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
        }
        .auth-button {
            width: 100%;
            padding: 0.75rem;
            background: #6366f1;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s;
        }
        .auth-button:hover {
            background: #4f46e5;
        }
        @media (max-width: 768px) {
            .auth-hero { display: none; }
            .auth-form-side { width: 100%; }
        }
    </style>
</head>
<body>
    <div class="auth-wrapper @yield('wrapper-class')">
        <div class="auth-card">
            <!-- Hero/Background side -->
            <div class="auth-hero" style="background-image: url('{{ asset($bgImage ?? 'images/login background.jpg') }}');"></div>
            <!-- Form side -->
            <div class="auth-form-side">
                <h2 class="text-2xl font-semibold text-gray-800 mb-6 text-center">@yield('title')</h2>
                @yield('content')
            </div>
        </div>
    </div>
</body>
</html>
