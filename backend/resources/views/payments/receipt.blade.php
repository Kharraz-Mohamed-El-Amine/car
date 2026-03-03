<!DOCTYPE html>
<html lang="{{ $lang ?? 'fr' }}" dir="{{ ($lang ?? 'fr') === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <title>Reçu #{{ str_pad($payment->id, 6, '0', STR_PAD_LEFT) }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'DejaVu Sans', sans-serif; color: #2d2d2d; font-size: 13px; line-height: 1.6; }
        @if(($lang ?? 'fr') === 'ar')
        body { direction: rtl; text-align: right; font-family: 'xbriyaz', 'DejaVu Sans', sans-serif; }
        .col-left { float: right; }
        .col-right { float: left; text-align: left; }
        @endif
        .page { padding: 50px 45px; }

        /* Header */
        .header { border-bottom: 3px solid #1a1a2e; padding-bottom: 25px; margin-bottom: 30px; }
        .company-name { font-size: 26px; font-weight: 900; color: #1a1a2e; letter-spacing: 2px; }
        .company-sub { font-size: 11px; color: #777; margin-top: 2px; letter-spacing: 1px; }
        .receipt-title { font-size: 20px; font-weight: 700; color: #1a1a2e; text-align: right; text-transform: uppercase; letter-spacing: 1px; }
        .receipt-meta { text-align: right; font-size: 12px; color: #666; margin-top: 5px; }
        .receipt-meta strong { color: #333; }

        /* Two-column layout */
        .row { overflow: hidden; margin-bottom: 25px; }
        .col-left { float: left; width: 50%; }
        .col-right { float: right; width: 50%; text-align: right; }

        /* Section */
        .section-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #999; margin-bottom: 8px; font-weight: 700; }
        .info-value { font-size: 14px; font-weight: 600; color: #1a1a2e; }
        .info-sub { font-size: 12px; color: #666; }

        /* Table */
        .detail-table { width: 100%; border-collapse: collapse; margin: 30px 0; }
        .detail-table th { background: #1a1a2e; color: #fff; padding: 12px 15px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
        .detail-table th:last-child { text-align: right; }
        .detail-table td { padding: 14px 15px; border-bottom: 1px solid #eee; }
        .detail-table td:last-child { text-align: right; font-weight: 600; }
        .detail-table tr:last-child td { border-bottom: none; }

        /* Totals */
        .totals { width: 50%; float: right; margin-top: 10px; }
        .totals-row { overflow: hidden; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
        .totals-row:last-child { border-bottom: 2px solid #1a1a2e; padding-top: 12px; }
        .totals-label { float: left; font-size: 13px; color: #666; }
        .totals-value { float: right; font-size: 13px; font-weight: 600; }
        .totals-row:last-child .totals-label,
        .totals-row:last-child .totals-value { font-size: 16px; color: #1a1a2e; font-weight: 700; }

        /* Status badge */
        .badge { display: inline-block; padding: 3px 14px; border-radius: 3px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
        .badge-paid { background: #d4edda; color: #155724; }
        .badge-pending { background: #fff3cd; color: #856404; }
        .badge-partial { background: #cce5ff; color: #004085; }
        .badge-refunded { background: #f8d7da; color: #721c24; }

        /* Footer */
        .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; }
        .footer-thanks { font-size: 15px; font-weight: 600; color: #1a1a2e; margin-bottom: 5px; }
        .footer-sub { font-size: 11px; color: #999; }

        .clearfix::after { content: ""; display: table; clear: both; }
    </style>
</head>
<body>
    <div class="page">
        {{-- HEADER --}}
        <div class="header clearfix">
            <div class="col-left">
                @php
                    $logoPath = public_path('storage/settings/logo.png');
                    $logoBase64 = null;
                    if (file_exists($logoPath)) {
                        $logoBase64 = 'data:image/png;base64,' . base64_encode(file_get_contents($logoPath));
                    }
                @endphp
                @if($logoBase64)
                    <img src="{{ $logoBase64 }}" style="max-height: 60px; width: auto;">
                @else
                    <div class="company-name">ELITE CAR TANGER</div>
                    <div class="company-sub">Location de Véhicules</div>
                @endif
            </div>
            <div class="col-right">
                <div class="receipt-title">Reçu de Paiement</div>
                <div class="receipt-meta">
                    <strong>N°</strong> {{ str_pad($payment->id, 6, '0', STR_PAD_LEFT) }}<br>
                    <strong>Date :</strong> {{ $payment->created_at->format('d/m/Y') }}
                </div>
            </div>
        </div>

        {{-- CLIENT INFO --}}
        <div class="row clearfix">
            <div class="col-left">
                <div class="section-label">Détails du Client</div>
                <div class="info-value">{{ $payment->reservation->customer_name ?? 'N/A' }}</div>
                <div class="info-sub">{{ $payment->reservation->customer_phone ?? '' }}</div>
                <div class="info-sub">{{ $payment->reservation->customer_email ?? '' }}</div>
            </div>
            <div class="col-right">
                <div class="section-label">Méthode & Statut</div>
                <div class="info-sub" style="margin-bottom: 5px;">
                    Méthode : <strong style="text-transform: capitalize;">{{ $payment->method === 'not_set' ? 'Non défini' : $payment->method }}</strong>
                </div>
                <span class="badge badge-{{ $payment->status }}">
                    @switch($payment->status)
                        @case('paid') Payé @break
                        @case('partial') Partiel @break
                        @case('refunded') Remboursé @break
                        @default En attente
                    @endswitch
                </span>
            </div>
        </div>

        {{-- INVOICE TABLE --}}
        <table class="detail-table">
            <thead>
                <tr>
                    <th>Désignation</th>
                    <th>Véhicule</th>
                    <th>Période</th>
                    <th>Montant</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Location de véhicule</td>
                    <td>{{ $payment->reservation->car->brand ?? '' }} {{ $payment->reservation->car->model ?? '' }}</td>
                    <td>
                        @if($payment->reservation->pickup_date && $payment->reservation->return_date)
                            Du {{ \Carbon\Carbon::parse($payment->reservation->pickup_date)->format('d/m/Y') }}
                            au {{ \Carbon\Carbon::parse($payment->reservation->return_date)->format('d/m/Y') }}
                        @else
                            N/A
                        @endif
                    </td>
                    <td>{{ number_format($payment->amount, 2, ',', ' ') }} MAD</td>
                </tr>
            </tbody>
        </table>

        {{-- TOTALS --}}
        <div class="clearfix">
            <div class="totals">
                <div class="totals-row clearfix">
                    <span class="totals-label">Montant Total</span>
                    <span class="totals-value">{{ number_format($payment->amount, 2, ',', ' ') }} MAD</span>
                </div>
                @if($payment->status === 'partial')
                <div class="totals-row clearfix">
                    <span class="totals-label">Montant Versé</span>
                    <span class="totals-value">{{ number_format($payment->amount_paid, 2, ',', ' ') }} MAD</span>
                </div>
                <div class="totals-row clearfix">
                    <span class="totals-label">Reste à Payer</span>
                    <span class="totals-value" style="color: #c0392b;">{{ number_format($payment->amount - $payment->amount_paid, 2, ',', ' ') }} MAD</span>
                </div>
                @endif
                <div class="totals-row clearfix">
                    <span class="totals-label">Montant Payé</span>
                    <span class="totals-value">{{ $payment->status === 'partial' ? number_format($payment->amount_paid, 2, ',', ' ') : number_format($payment->amount, 2, ',', ' ') }} MAD</span>
                </div>
            </div>
        </div>

        {{-- FOOTER --}}
        <div class="footer" style="clear: both;">
            <p class="footer-thanks">Merci de votre confiance.</p>
            <p class="footer-sub">ELITE CAR TANGER — Location de Véhicules — Tanger, Maroc</p>
        </div>
    </div>
</body>
</html>
