<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class BackfillPayments extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:backfill-payments';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create missing payments for reservations';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $reservations = \App\Models\Reservation::whereDoesntHave('payments')->get();
        
        $this->info("Found " . $reservations->count() . " reservations without payments.");

        foreach ($reservations as $reservation) {
            $reservation->payments()->create([
                'amount' => $reservation->total_price,
                'status' => 'pending',
                'method' => 'not_set',
            ]);
            $this->comment("Created payment for reservation #{$reservation->id}");
        }

        $this->info("Backfill completed.");
    }
}
