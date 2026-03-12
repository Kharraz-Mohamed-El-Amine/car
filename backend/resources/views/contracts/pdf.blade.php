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
            font-family: 'Amiri', 'DejaVu Sans', sans-serif;
            text-align: right;
        }
        .rtl {
            direction: rtl;
            text-align: right;
            font-family: 'Amiri', 'DejaVu Sans', sans-serif;
        }
        .rtl .header-content { text-align: left; }
        .rtl .logo { left: auto; right: 0; }
        .rtl .info-grid .label { text-align: right; }
        .rtl .info-grid .value { text-align: left; }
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
    <div class="{{ $language === 'ar' ? 'rtl' : '' }}">
        <div class="header">
        @if($logoBase64)
            <img src="{{ $logoBase64 }}" class="logo" alt="Logo">
        @else
            <div style="font-size: 22px; font-weight: 900; color: #1a1a2e; letter-spacing: 2px;">ELITE CAR TANGER</div>
        @endif
        <div class="header-content">
            <h1>
                @if($language === 'ar') {{ $arabic->utf8Glyphs('عقد إيجار سيارة') }}
                @elseif($language === 'fr') Contrat de Location de Véhicule
                @else Vehicle Rental Contract
                @endif
            </h1>
            <div class="contract-number">{{ $contract->contract_number }}</div>
            <div class="date">
                @if($language === 'ar') {{ $arabic->utf8Glyphs('تاريخ الإنشاء:') }}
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
            @if($language === 'ar') {{ $arabic->utf8Glyphs('معلومات العميل') }}
            @elseif($language === 'fr') Informations du Client
            @else Client Information
            @endif
        </div>
        <table class="info-grid">
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('الاسم الكامل') }}
                    @elseif($language === 'fr') Nom Complet
                    @else Full Name
                    @endif
                </td>
                <td class="value">{{ $language === 'ar' ? $arabic->utf8Glyphs($reservation->customer_name) : $reservation->customer_name }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('البريد الإلكتروني') }}
                    @elseif($language === 'fr') Email
                    @else Email
                    @endif
                </td>
                <td class="value">{{ $reservation->customer_email }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('الهاتف') }}
                    @elseif($language === 'fr') Téléphone
                    @else Phone
                    @endif
                </td>
                <td class="value">{{ $language === 'ar' ? $arabic->utf8Glyphs($reservation->customer_phone) : $reservation->customer_phone }}</td>
            </tr>
        </table>
    </div>

    {{-- ─── Vehicle Info ─── --}}
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') {{ $arabic->utf8Glyphs('معلومات السيارة') }}
            @elseif($language === 'fr') Informations du Véhicule
            @else Vehicle Information
            @endif
        </div>
        <table class="info-grid">
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('السيارة') }}
                    @elseif($language === 'fr') Véhicule
                    @else Vehicle
                    @endif
                </td>
                <td class="value">{{ $language === 'ar' ? $arabic->utf8Glyphs($car->brand . ' ' . $car->model . ' (' . $car->year . ')') : $car->brand . ' ' . $car->model . ' (' . $car->year . ')' }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('لوحة الترخيص') }}
                    @elseif($language === 'fr') Immatriculation
                    @else License Plate
                    @endif
                </td>
                <td class="value">{{ $car->license_plate ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('ناقل الحركة') }}
                    @elseif($language === 'fr') Transmission
                    @else Transmission
                    @endif
                </td>
                <td class="value">{{ ucfirst($car->transmission) }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('الوقود') }}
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
            @if($language === 'ar') {{ $arabic->utf8Glyphs('فترة الإيجار') }}
            @elseif($language === 'fr') Période de Location
            @else Rental Period
            @endif
        </div>
        <table class="info-grid">
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('من') }}
                    @elseif($language === 'fr') Du
                    @else From
                    @endif
                </td>
                <td class="value">{{ \Carbon\Carbon::parse($contract->start_date)->format('d/m/Y') }}</td>
            </tr>
            <tr>
                <td class="label">
                    @if($language === 'ar') {{ $arabic->utf8Glyphs('إلى') }}
                    @elseif($language === 'fr') Au
                    @else To
                    @endif
                </td>
                <td class="value">{{ \Carbon\Carbon::parse($contract->end_date)->format('d/m/Y') }}</td>
            </tr>
        </table>

        <div class="highlight-box" style="text-align: center;">
            <div class="total-label">
                @if($language === 'ar') {{ $arabic->utf8Glyphs('المبلغ الإجمالي') }}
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
            @if($language === 'ar') {{ $arabic->utf8Glyphs('ملاحظات') }}
            @elseif($language === 'fr') Notes
            @else Notes
            @endif
        </div>
        <div class="notes">{{ $language === 'ar' ? $arabic->utf8Glyphs($contract->notes) : $contract->notes }}</div>
    </div>
    @endif

    {{-- ─── Terms ─── --}}
    <div class="section">
        <div class="section-title">
            @if($language === 'ar') {{ $arabic->utf8Glyphs('الشروط والأحكام') }}
            @elseif($language === 'fr') Conditions Générales
            @else Terms & Conditions
            @endif
        </div>
        <div class="terms">
            @if($contract->terms)
                {{-- If terms are provided from DB, we still pass them to utf8Glyphs if Arabic --}}
                {!! nl2br(e($language === 'ar' ? $arabic->utf8Glyphs($contract->terms) : $contract->terms)) !!}
            @else
                {{-- Default terms using OL to keep numbers latin and aligned outside --}}
                @if($language === 'ar')
                    <ol style="margin: 0; padding-right: 0; list-style-position: inside; direction: rtl; text-align: right;">
                        <li style="margin-bottom: 4px;">{{ $arabic->utf8Glyphs('يلتزم المستأجر بإعادة السيارة في الحالة التي استلمها بها.') }}</li>
                        <li style="margin-bottom: 4px;">{{ $arabic->utf8Glyphs('أي أضرار تلحق بالسيارة خلال فترة الإيجار تقع على عاتق المستأجر.') }}</li>
                        <li style="margin-bottom: 4px;">{{ $arabic->utf8Glyphs('يجب إعادة السيارة في الموعد المحدد. أي تأخير سيتم احتساب رسوم إضافية عليه.') }}</li>
                        <li style="margin-bottom: 4px;">{{ $arabic->utf8Glyphs('يمنع منعاً باتاً التدخين داخل السيارة.') }}</li>
                        <li>{{ $arabic->utf8Glyphs('السيارة مؤمنة ضد الحوادث حسب شروط التأمين المرفقة.') }}</li>
                    </ol>
                @elseif($language === 'fr')
                    <ol style="margin: 0; padding-left: 0; list-style-position: inside;">
                        <li style="margin-bottom: 4px;">Le locataire s'engage à restituer le véhicule dans l'état dans lequel il l'a reçu.</li>
                        <li style="margin-bottom: 4px;">Tout dommage causé au véhicule pendant la période de location est à la charge du locataire.</li>
                        <li style="margin-bottom: 4px;">Le véhicule doit être restitué à la date convenue. Tout retard entraînera des frais supplémentaires.</li>
                        <li style="margin-bottom: 4px;">Il est strictement interdit de fumer dans le véhicule.</li>
                        <li>Le véhicule est assuré contre les accidents selon les conditions d'assurance jointes.</li>
                    </ol>
                @else
                    <ol style="margin: 0; padding-left: 0; list-style-position: inside;">
                        <li style="margin-bottom: 4px;">The renter agrees to return the vehicle in the condition it was received.</li>
                        <li style="margin-bottom: 4px;">Any damage to the vehicle during the rental period is the responsibility of the renter.</li>
                        <li style="margin-bottom: 4px;">The vehicle must be returned on the agreed date. Any delay will incur additional charges.</li>
                        <li style="margin-bottom: 4px;">Smoking inside the vehicle is strictly prohibited.</li>
                        <li>The vehicle is insured against accidents per the attached insurance terms.</li>
                    </ol>
                @endif
            @endif
        </div>
    </div>

    {{-- ─── Signatures ─── --}}
    <div class="signature-area">
        <div class="signature-box">
            <div class="signature-line"></div>
            <div>
                @if($language === 'ar') {{ $arabic->utf8Glyphs('توقيع المؤجر') }}
                @elseif($language === 'fr') Signature du Loueur
                @else Lessor Signature
                @endif
            </div>
        </div>
        <div class="signature-box" style="float: right;">
            <div class="signature-line"></div>
            <div>
                @if($language === 'ar') {{ $arabic->utf8Glyphs('توقيع المستأجر') }}
                @elseif($language === 'fr') Signature du Locataire
                @else Renter Signature
                @endif
            </div>
        </div>
    </div>

    {{-- ─── Footer ─── --}}
    <div class="footer">
        {{ $contract->contract_number }} •
        @if($language === 'ar') {{ $arabic->utf8Glyphs('تم إنشاؤه بواسطة RentaCarPro') }}
        @elseif($language === 'fr') Généré par RentaCarPro
        @else Generated by RentaCarPro
        @endif
        • {{ now()->format('d/m/Y H:i') }}
    </div>
    </div>
</body>
</html>
