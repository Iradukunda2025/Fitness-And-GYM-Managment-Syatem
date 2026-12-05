@extends('auth.layout')

@section('title', 'Login')

@section('content')
<form method="POST" action="/api/login" class="space-y-4">
    @csrf
    <input name="email" type="email" placeholder="Email" class="auth-input" required>
    <input name="password" type="password" placeholder="Password" class="auth-input" required>
    <button type="submit" class="auth-button">Login</button>
</form>
<div class="mt-4 text-center">
    <a href="{{ route('register') }}" class="text-sm text-indigo-600 hover:underline">Don't have an account? Register</a>
</div>
@endsection
