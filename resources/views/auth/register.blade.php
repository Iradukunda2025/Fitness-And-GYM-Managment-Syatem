@extends('auth.register-layout')

@section('title', 'Register')

@section('content')
<form method="POST" action="/api/register" class="space-y-4">
    @csrf
    <input name="name" type="text" placeholder="Full Name" class="auth-input" required>
    <input name="email" type="email" placeholder="Email" class="auth-input" required>
    <input name="password" type="password" placeholder="Password" class="auth-input" required>
    <input name="password_confirmation" type="password" placeholder="Confirm Password" class="auth-input" required>
    <button type="submit" class="auth-button">Create Account</button>
</form>
<div class="mt-4 text-center">
    <a href="{{ route('login') }}" class="text-sm text-indigo-600 hover:underline">Already have an account? Login</a>
</div>
@endsection
