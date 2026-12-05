<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('status')->default('active')->change();
        });
    }

    public function down(): void
    {
        DB::table('users')->where('status', 'pending')->update(['status' => 'suspended']);

        Schema::table('users', function (Blueprint $table) {
            $table->enum('status', ['active', 'suspended', 'deactivated'])->default('active')->change();
        });
    }
};
