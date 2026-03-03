<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaymentRequest;
use App\Models\Payment;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    use ApiResponse;

    /**
     * GET /api/payments
     */
    public function index(): JsonResponse
    {
        $payments = Payment::with('reservation.car')->latest()->paginate(15);
        return $this->successResponse($payments);
    }

    /**
     * POST /api/payments
     */
    public function store(StorePaymentRequest $request): JsonResponse
    {
        $data = $request->validated();
        $payment = Payment::create($data);

        if ($payment->status === 'completed') {
            Log::info("Payment #{$payment->id} completed for reservation #{$payment->reservation_id}");
        }

        return $this->successResponse($payment, 'Payment recorded successfully', 201);
    }

    /**
     * GET /api/payments/{id}
     */
    public function show(Payment $payment): JsonResponse
    {
        return $this->successResponse($payment->load('reservation.car'));
    }

    /**
     * PATCH /api/payments/{id}/status
     */
    public function updateStatus(Request $request, Payment $payment): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'in:pending,paid,partial,refunded'],
        ]);

        $oldStatus = $payment->status;
        $payment->update(['status' => $request->status]);

        if ($payment->status === 'completed' && $oldStatus !== 'completed') {
            Log::info("Payment #{$payment->id} status changed to completed for reservation #{$payment->reservation_id}");
        }

        return $this->successResponse($payment, 'Payment status updated successfully');
    }

    /**
     * UPDATE /api/payments/{id}
     */
    public function update(Request $request, Payment $payment): JsonResponse
    {
        $validated = $request->validate([
            'amount'      => ['sometimes', 'numeric', 'min:0'],
            'amount_paid' => ['sometimes', 'numeric', 'min:0'],
            'method'      => ['sometimes', 'in:cash,card,transfer,not_set'],
            'status'      => ['sometimes', 'in:pending,paid,partial,refunded'],
            'reference'   => ['nullable', 'string'],
            'notes'       => ['nullable', 'string'],
        ]);

        $payment->update($validated);

        return $this->successResponse($payment, 'Payment updated successfully');
    }

    /**
     * DELETE /api/payments/{id}
     */
    public function destroy(Payment $payment): JsonResponse
    {
        $payment->delete();
        return $this->successResponse(null, 'Payment deleted successfully');
    }

    /**
     * GET /api/payments/{payment}/receipt
     */
    public function generateReceipt(Request $request, Payment $payment)
    {
        $payment->load(['reservation.car']);
        $lang = $request->query('lang', 'fr');

        $html = view('payments.receipt', [
            'payment' => $payment,
            'lang'    => $lang,
        ])->render();

        if ($lang === 'ar') {
            $mpdf = new \Mpdf\Mpdf([
                'mode'              => 'utf-8',
                'format'            => 'A4',
                'default_font'      => 'xbriyaz',
                'default_font_size' => 11,
                'autoArabic'        => true,
                'autoLangToFont'    => true,
                'tempDir'           => storage_path('app/temp'),
            ]);
            $mpdf->SetDirectionality('rtl');
            $mpdf->WriteHTML($html);
            return response($mpdf->Output('', \Mpdf\Output\Destination::STRING_RETURN), 200, [
                'Content-Type'        => 'application/pdf',
                'Content-Disposition' => "attachment; filename=\"Recu_Paiement_{$payment->id}.pdf\"",
            ]);
        }

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadHTML($html);
        return $pdf->download("Recu_Paiement_{$payment->id}.pdf");
    }
}
