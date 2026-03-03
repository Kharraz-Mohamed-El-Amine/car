<!DOCTYPE html>
<html lang="{{ $language }}" dir="{{ $language === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="UTF-8">
    <title>{{ $contract->contract_number }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 11px;
            color: #1a1a1a;
            line-height: 1.5;
            padding: 30px;
        }
        @if($language === 'ar')
        body {
            direction: rtl;
            text-align: right;
            font-family: 'xbriyaz', 'DejaVu Sans', sans-serif;
        }
        .header-content { text-align: left; }
        .logo { left: auto; right: 0; }
        .info-grid .label { text-align: right; }
        @endif
        .header {
            position: relative;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 15px;
            margin-bottom: 25px;
            height: 80px;
        }
        .logo {
            position: absolute;
            top: 0;
            left: 0;
            max-width: 150px;
            max-height: 60px;
        }
        .header-content {
            text-align: right;
        }
        .header h1 {
            font-size: 20px;
            color: #2563eb;
            margin-bottom: 2px;
        }
        .contract-number {
            font-size: 12px;
            color: #666;
            font-family: monospace;
        }
        .date {
            font-size: 10px;
            color: #888;
        }
        .car-image-container {
            text-align: center;
            margin: 15px 0;
        }
        .car-image {
            max-width: 300px;
            max-height: 150px;
            border-radius: 8px;
        }
        .section {
            margin-bottom: 20px;
        }
        .section-title {
            font-size: 13px;
            font-weight: bold;
            color: #2563eb;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 4px;
            margin-bottom: 10px;
        }
        .info-grid {
            width: 100%;
            border-collapse: collapse;
        }
        .info-grid td {
            padding: 4px 8px;
            vertical-align: top;
        }
        .info-grid .label {
            color: #666;
            font-weight: bold;
            width: 30%;
        }
        .highlight-box {
            background: #f0f7ff;
            border: 1px solid #bfdbfe;
            border-radius: 6px;
            padding: 12px;
            margin: 12px 0;
            text-align: center;
        }
        .total-label {
            font-size: 10px;
            color: #666;
            text-transform: uppercase;
        }
        .total-value {
            font-size: 20px;
            font-weight: bold;
            color: #2563eb;
        }
        .terms {
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 4px;
            padding: 12px;
            font-size: 9px;
            color: #444;
        }
        .signature-area {
            margin-top: 30px;
            width: 100%;
        }
        .signature-box {
            width: 45%;
            display: inline-block;
            text-align: center;
        }
        .signature-line {
            border-bottom: 1px solid #333;
            margin: 40px 20px 5px;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 8px;
            color: #aaa;
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        @if($logoBase64)
            <img src="{{ $logoBase64 }}" class="logo" alt="Logo">
        @else
            <div style="font-size: 22px; font-weight: 900; color: #1a1a2e; letter-spacing: 2px;">ELITE CAR TANGER</div>
        @endif
        <div class="header-content">
            <h1>
                @if($language === 'ar') عقد إيجار سيارة
                @elseif($language === 'fr') Contrat de Location de Véhicule
                @else Vehicle Rental Contract
                @endif
            </h1>
            <div class="contract-number">{{ $contract->contract_number }}</div>
            <div class="date">
                @if($language === 'ar') تاريخ الإنشاء:
                @elseif($language === 'fr') Date de création :
                @else Created on:
                @endif
                {{ $contract->created_at->format('d/m/Y') }}
            </div>
        </div>
    </div>



    {{-- ─── Client Info ─── --}}
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') معلومات العميل
            @elseif($language === 'fr') Informations du Client
            @else Client Information
            @endif
        </div>
        <table class="info-grid">
            <tr>
                <td class="label">
                    @if($language === 'ar') الاسم الكامل
                    @elseif($language === 'fr') Nom Complet
                    @else Full Name
                    @endif
                </td>
                <td class="value">{{ $reservation->customer_name }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') البريد الإلكتروني
                    @elseif($language === 'fr') Email
                    @else Email
                    @endif
                </td>
                <td class="value">{{ $reservation->customer_email }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') الهاتف
                    @elseif($language === 'fr') Téléphone
                    @else Phone
                    @endif
                </td>
                <td class="value">{{ $reservation->customer_phone }}</td>
            </tr>
        </table>
    </div>

    {{-- ─── Vehicle Info ─── --}}
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') معلومات السيارة
            @elseif($language === 'fr') Informations du Véhicule
            @else Vehicle Information
            @endif
        </div>
        <table class="info-grid">
            <tr>
                <td class="label">
                    @if($language === 'ar') السيارة
                    @elseif($language === 'fr') Véhicule
                    @else Vehicle
                    @endif
                </td>
                <td class="value">{{ $car->brand }} {{ $car->model }} ({{ $car->year }})</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') لوحة الترخيص
                    @elseif($language === 'fr') Immatriculation
                    @else License Plate
                    @endif
                </td>
                <td class="value">{{ $car->license_plate ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') ناقل الحركة
                    @elseif($language === 'fr') Transmission
                    @else Transmission
                    @endif
                </td>
                <td class="value">{{ ucfirst($car->transmission) }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') الوقود
                    @elseif($language === 'fr') Carburant
                    @else Fuel
                    @endif
                </td>
                <td class="value">{{ ucfirst($car->fuel_type) }}</td>
            </tr>
        </table>
    </div>

    {{-- ─── Rental Period ─── --}}
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') فترة الإيجار
            @elseif($language === 'fr') Période de Location
            @else Rental Period
            @endif
        </div>
        <table class="info-grid">
            <tr>
                <td class="label">
                    @if($language === 'ar') من
                    @elseif($language === 'fr') Du
                    @else From
                    @endif
                </td>
                <td class="value">{{ \Carbon\Carbon::parse($contract->start_date)->format('d/m/Y') }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') إلى
                    @elseif($language === 'fr') Au
                    @else To
                    @endif
                </td>
                <td class="value">{{ \Carbon\Carbon::parse($contract->end_date)->format('d/m/Y') }}</td>
            </tr>
        </table>

        <div class="highlight-box" style="text-align: center;">
            <div class="total-label">
                @if($language === 'ar') المبلغ الإجمالي
                @elseif($language === 'fr') Montant Total
                @else Total Amount
                @endif
            </div>
            <div class="total-value">{{ number_format($contract->total_price, 2) }} MAD</div>
        </div>
    </div>

    {{-- ─── Notes ─── --}}
    @if($contract->notes)
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') ملاحظات
            @elseif($language === 'fr') Notes
            @else Notes
            @endif
        </div>
        <div class="notes">{{ $contract->notes }}</div>
    </div>
    @endif

    {{-- ─── Terms ─── --}}
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') الشروط والأحكام
            @elseif($language === 'fr') Conditions Générales
            @else Terms & Conditions
            @endif
        </div>
        <div class="terms">
            @if($contract->terms)
                {!! nl2br(e($contract->terms)) !!}
            @else
                @if($language === 'ar')
                    1. يلتزم المستأجر بإعادة السيارة في الحالة التي استلمها بها.<br>
                    2. أي أضرار تلحق بالسيارة خلال فترة الإيجار تقع على عاتق المستأجر.<br>
                    3. يجب إعادة السيارة في الموعد المحدد. أي تأخير سيتم احتساب رسوم إضافية عليه.<br>
                    4. يمنع منعاً باتاً التدخين داخل السيارة.<br>
                    5. السيارة مؤمنة ضد الحوادث حسب شروط التأمين المرفقة.
                @elseif($language === 'fr')
                    1. Le locataire s'engage à restituer le véhicule dans l'état dans lequel il l'a reçu.<br>
                    2. Tout dommage causé au véhicule pendant la période de location est à la charge du locataire.<br>
                    3. Le véhicule doit être restitué à la date convenue. Tout retard entraînera des frais supplémentaires.<br>
                    4. Il est strictement interdit de fumer dans le véhicule.<br>
                    5. Le véhicule est assuré contre les accidents selon les conditions d'assurance jointes.
                @else
                    1. The renter agrees to return the vehicle in the condition it was received.<br>
                    2. Any damage to the vehicle during the rental period is the responsibility of the renter.<br>
                    3. The vehicle must be returned on the agreed date. Any delay will incur additional charges.<br>
                    4. Smoking inside the vehicle is strictly prohibited.<br>
                    5. The vehicle is insured against accidents per the attached insurance terms.
                @endif
            @endif
        </div>
    </div>

    {{-- ─── Signatures ─── --}}
    <div class="signature-area">
        <div class="signature-box">
            <div class="signature-line"></div>
            <div>
                @if($language === 'ar') توقيع المؤجر
                @elseif($language === 'fr') Signature du Loueur
                @else Lessor Signature
                @endif
            </div>
        </div>
        <div class="signature-box" style="float: right;">
            <div class="signature-line"></div>
            <div>
                @if($language === 'ar') توقيع المستأجر
                @elseif($language === 'fr') Signature du Locataire
                @else Renter Signature
                @endif
            </div>
        </div>
    </div>

    {{-- ─── Footer ─── --}}
    <div class="footer">
        {{ $contract->contract_number }} •
        @if($language === 'ar') تم إنشاؤه بواسطة RentaCarPro
        @elseif($language === 'fr') Généré par RentaCarPro
        @else Generated by RentaCarPro
        @endif
        • {{ now()->format('d/m/Y H:i') }}
    </div>
</body>
</html>
