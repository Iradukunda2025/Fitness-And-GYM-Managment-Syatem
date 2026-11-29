<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title') - Gym Management</title>
    @vite(['resources/css/app.css','resources/css/auth.css'])
</head>
<body class="bg-gray-100 flex min-h-screen items-center justify-center">
    <div class="flex w-full max-w-4xl bg-white shadow-lg rounded-lg overflow-hidden">
        <!-- Hero side -->
        <div class="hidden md:block w-1/2 bg-cover bg-center" style="background-image: url('{{ asset('images/heror.jpg') }}');"></div>
        <!-- Form side -->
        <div class="w-full md:w-1/2 p-8">
            <h2 class="text-2xl font-semibold text-gray-800 mb-6 text-center">@yield('title')</h2>
            @yield('content')
        </div>
    </div>
</body>
</html>