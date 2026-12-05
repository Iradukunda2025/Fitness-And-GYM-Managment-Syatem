<?php

use Illuminate\Support\Facades\Route;

$frontend = static function () {
    $frontendIndex = public_path('frontend-app/index.html');

    if (is_file($frontendIndex)) {
        return response()->file($frontendIndex);
    }

    return response()->view('landing');
};

Route::view('/landing', 'landing')->name('landing');
Route::get('/', $frontend);
Route::get('/login', $frontend)->name('login');
Route::get('/register', $frontend)->name('register');
Route::get('/{path}', $frontend)->where('path', '.*');
