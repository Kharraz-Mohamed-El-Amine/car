<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name'     => 'Administrator',
                'email'    => 'admin@admin.com',
                'password' => Hash::make('password'),
                'role'     => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'staff@staff.com'],
            [
                'name'     => 'Staff User',
                'email'    => 'staff@staff.com',
                'password' => Hash::make('password'),
                'role'     => 'staff',
            ]
        );

        $this->command->info('Admin user created: admin@admin.com / password');
        $this->command->info('Staff user created: staff@staff.com / password');
    }
}