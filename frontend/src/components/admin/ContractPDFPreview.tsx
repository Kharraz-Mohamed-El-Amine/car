import { Car, Contract, Reservation, SiteSettings } from '@/types';
import { format, differenceInDays } from 'date-fns';
import { useTranslation } from 'react-i18next';

interface ContractPDFPreviewProps {
  contract: Contract;
  reservation: Reservation;
  car: Car;
  settings: SiteSettings;
}

const ContractPDFPreview = ({
  contract,
  reservation,
  car,
  settings,
}: ContractPDFPreviewProps) => {
  const { t } = useTranslation();
  const isRTL = contract.language === 'ar';
  const days = differenceInDays(new Date(reservation.returnDate), new Date(reservation.pickupDate)) + 1;

  // Language-specific labels
  const labels = {
    en: {
      title: 'CAR RENTAL CONTRACT',
      contractNumber: 'Contract No.',
      date: 'Date',
      lessor: 'LESSOR (Rental Agency)',
      lessee: 'LESSEE (Customer)',
      company: 'Company',
      address: 'Address',
      phone: 'Phone',
      email: 'Email',
      name: 'Full Name',
      idNumber: 'ID/Passport',
      vehicle: 'VEHICLE DETAILS',
      model: 'Model',
      year: 'Year',
      plate: 'License Plate',
      transmission: 'Transmission',
      fuel: 'Fuel Type',
      rentalPeriod: 'RENTAL PERIOD',
      pickupDate: 'Pick-up Date',
      returnDate: 'Return Date',
      pickupLocation: 'Pick-up Location',
      returnLocation: 'Return Location',
      duration: 'Duration',
      daysText: 'days',
      financial: 'FINANCIAL DETAILS',
      dailyRate: 'Daily Rate',
      totalAmount: 'Total Amount',
      paymentMethod: 'Payment Method',
      terms: 'TERMS AND CONDITIONS',
      termsContent: `1. The lessee agrees to return the vehicle in the same condition as received.
2. The lessee is responsible for all traffic violations incurred during the rental period.
3. The vehicle must not be used for illegal purposes or driven outside the agreed territory.
4. Basic insurance is included. The lessee is responsible for the deductible in case of accident.
5. Fuel must be returned at the same level as pick-up or a refueling charge will apply.
6. Late returns will be charged at the daily rate plus applicable penalties.
7. The lessee must report any accident or damage immediately to the lessor.
8. Early termination may result in additional charges.`,
      signatures: 'SIGNATURES',
      lessorSignature: 'Lessor Signature',
      lesseeSignature: 'Lessee Signature',
      footer: 'This contract is governed by the laws of Morocco.',
    },
    fr: {
      title: 'CONTRAT DE LOCATION DE VÉHICULE',
      contractNumber: 'Contrat N°',
      date: 'Date',
      lessor: 'LOUEUR (Agence de Location)',
      lessee: 'LOCATAIRE (Client)',
      company: 'Société',
      address: 'Adresse',
      phone: 'Téléphone',
      email: 'Email',
      name: 'Nom Complet',
      idNumber: 'CIN/Passeport',
      vehicle: 'DÉTAILS DU VÉHICULE',
      model: 'Modèle',
      year: 'Année',
      plate: 'Immatriculation',
      transmission: 'Transmission',
      fuel: 'Carburant',
      rentalPeriod: 'PÉRIODE DE LOCATION',
      pickupDate: 'Date de Prise',
      returnDate: 'Date de Retour',
      pickupLocation: 'Lieu de Prise',
      returnLocation: 'Lieu de Retour',
      duration: 'Durée',
      daysText: 'jours',
      financial: 'DÉTAILS FINANCIERS',
      dailyRate: 'Tarif Journalier',
      totalAmount: 'Montant Total',
      paymentMethod: 'Mode de Paiement',
      terms: 'CONDITIONS GÉNÉRALES',
      termsContent: `1. Le locataire s'engage à restituer le véhicule dans le même état qu'à la prise.
2. Le locataire est responsable de toutes les infractions au code de la route pendant la location.
3. Le véhicule ne doit pas être utilisé à des fins illégales ou conduit hors du territoire convenu.
4. L'assurance de base est incluse. Le locataire est responsable de la franchise en cas d'accident.
5. Le carburant doit être restitué au même niveau qu'à la prise, sinon des frais s'appliquent.
6. Les retours tardifs seront facturés au tarif journalier plus les pénalités applicables.
7. Le locataire doit signaler immédiatement tout accident ou dommage au loueur.
8. Une résiliation anticipée peut entraîner des frais supplémentaires.`,
      signatures: 'SIGNATURES',
      lessorSignature: 'Signature du Loueur',
      lesseeSignature: 'Signature du Locataire',
      footer: 'Ce contrat est régi par les lois du Maroc.',
    },
    ar: {
      title: 'عقد تأجير السيارات',
      contractNumber: 'رقم العقد',
      date: 'التاريخ',
      lessor: 'المؤجر (وكالة التأجير)',
      lessee: 'المستأجر (العميل)',
      company: 'الشركة',
      address: 'العنوان',
      phone: 'الهاتف',
      email: 'البريد الإلكتروني',
      name: 'الاسم الكامل',
      idNumber: 'رقم الهوية/جواز السفر',
      vehicle: 'تفاصيل السيارة',
      model: 'الموديل',
      year: 'السنة',
      plate: 'رقم اللوحة',
      transmission: 'ناقل الحركة',
      fuel: 'نوع الوقود',
      rentalPeriod: 'فترة الإيجار',
      pickupDate: 'تاريخ الاستلام',
      returnDate: 'تاريخ الإرجاع',
      pickupLocation: 'مكان الاستلام',
      returnLocation: 'مكان الإرجاع',
      duration: 'المدة',
      daysText: 'أيام',
      financial: 'التفاصيل المالية',
      dailyRate: 'السعر اليومي',
      totalAmount: 'المبلغ الإجمالي',
      paymentMethod: 'طريقة الدفع',
      terms: 'الشروط والأحكام',
      termsContent: `1. يتعهد المستأجر بإعادة السيارة بنفس الحالة التي استلمها بها.
2. المستأجر مسؤول عن جميع المخالفات المرورية خلال فترة الإيجار.
3. لا يجوز استخدام السيارة لأغراض غير قانونية أو قيادتها خارج المنطقة المتفق عليها.
4. التأمين الأساسي مشمول. المستأجر مسؤول عن نسبة التحمل في حالة وقوع حادث.
5. يجب إعادة الوقود بنفس المستوى عند الاستلام أو سيتم تطبيق رسوم التزود بالوقود.
6. سيتم احتساب رسوم التأخير بالسعر اليومي بالإضافة إلى الغرامات المطبقة.
7. يجب على المستأجر الإبلاغ فوراً عن أي حادث أو ضرر للمؤجر.
8. قد يؤدي الإنهاء المبكر إلى رسوم إضافية.`,
      signatures: 'التوقيعات',
      lessorSignature: 'توقيع المؤجر',
      lesseeSignature: 'توقيع المستأجر',
      footer: 'يخضع هذا العقد لقوانين المملكة المغربية.',
    },
  };

  const l = labels[contract.language];

  return (
    <div 
      className={`bg-white text-black p-8 max-w-[210mm] mx-auto print:p-4 print:max-w-none ${isRTL ? 'rtl' : 'ltr'}`}
      style={{ fontFamily: isRTL ? 'Noto Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <div className="border-b-2 border-black pb-4 mb-6">
        <div className="flex justify-between items-start">
          <div>
            {settings.logo ? (
              <img src={settings.logo} alt="Logo" className="h-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold text-primary">{settings.companyName}</div>
            )}
            <div className="text-sm text-gray-600">{settings.address}, {settings.city}</div>
          </div>
          <div className={`text-${isRTL ? 'left' : 'right'}`}>
            <div className="text-sm">
              <strong>{l.contractNumber}</strong> {contract.contractNumber}
            </div>
            <div className="text-sm">
              <strong>{l.date}:</strong> {format(new Date(contract.createdAt), 'dd/MM/yyyy')}
            </div>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center mt-4">{l.title}</h1>
      </div>

      {/* Parties */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Lessor */}
        <div className="border border-gray-300 rounded-lg p-4">
          <h3 className="font-bold text-lg mb-3 border-b pb-2">{l.lessor}</h3>
          <div className="space-y-1 text-sm">
            <p><strong>{l.company}:</strong> {settings.legalName || settings.companyName}</p>
            <p><strong>{l.address}:</strong> {settings.address}, {settings.city}</p>
            <p><strong>{l.phone}:</strong> {settings.phone}</p>
            <p><strong>{l.email}:</strong> {settings.email}</p>
          </div>
        </div>

        {/* Lessee */}
        <div className="border border-gray-300 rounded-lg p-4">
          <h3 className="font-bold text-lg mb-3 border-b pb-2">{l.lessee}</h3>
          <div className="space-y-1 text-sm">
            <p><strong>{l.name}:</strong> {reservation.customerName}</p>
            <p><strong>{l.idNumber}:</strong> {reservation.customerIdNumber}</p>
            <p><strong>{l.phone}:</strong> {reservation.customerPhone}</p>
            <p><strong>{l.email}:</strong> {reservation.customerEmail}</p>
          </div>
        </div>
      </div>

      {/* Vehicle Details */}
      <div className="border border-gray-300 rounded-lg p-4 mb-6">
        <h3 className="font-bold text-lg mb-3 border-b pb-2">{l.vehicle}</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <p><strong>{l.model}:</strong> {car.brand} {car.model}</p>
          <p><strong>{l.year}:</strong> {car.year}</p>
          <p><strong>{l.plate}:</strong> {car.licensePlate || 'N/A'}</p>
          <p><strong>{l.transmission}:</strong> {car.transmission}</p>
          <p><strong>{l.fuel}:</strong> {car.fuelType}</p>
          <p><strong>{t('cars.specs.seats')}:</strong> {car.seats}</p>
        </div>
      </div>

      {/* Rental Period */}
      <div className="border border-gray-300 rounded-lg p-4 mb-6">
        <h3 className="font-bold text-lg mb-3 border-b pb-2">{l.rentalPeriod}</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <p><strong>{l.pickupDate}:</strong> {format(new Date(reservation.pickupDate), 'dd/MM/yyyy')}</p>
          <p><strong>{l.returnDate}:</strong> {format(new Date(reservation.returnDate), 'dd/MM/yyyy')}</p>
          <p><strong>{l.pickupLocation}:</strong> {reservation.pickupLocation}</p>
          <p><strong>{l.returnLocation}:</strong> {reservation.returnLocation}</p>
          <p><strong>{l.duration}:</strong> {days} {l.daysText}</p>
        </div>
      </div>

      {/* Financial Details */}
      <div className="border border-gray-300 rounded-lg p-4 mb-6 bg-gray-50">
        <h3 className="font-bold text-lg mb-3 border-b pb-2">{l.financial}</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <p><strong>{l.dailyRate}:</strong> {car.pricePerDay} MAD</p>
          <p className="text-lg font-bold"><strong>{l.totalAmount}:</strong> {reservation.totalPrice} MAD</p>
          <p><strong>{l.paymentMethod}:</strong> {t('admin.payments.methods.cash')}</p>
        </div>
      </div>

      {/* Terms and Conditions */}
      <div className="border border-gray-300 rounded-lg p-4 mb-6">
        <h3 className="font-bold text-lg mb-3 border-b pb-2">{l.terms}</h3>
        <pre className="text-xs whitespace-pre-wrap font-sans">{l.termsContent}</pre>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-8 mt-8">
        <div className="text-center">
          <div className="border-t border-black pt-2 mt-16">
            <p className="font-bold">{l.lessorSignature}</p>
            <p className="text-sm text-gray-600">{settings.companyName}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="border-t border-black pt-2 mt-16">
            <p className="font-bold">{l.lesseeSignature}</p>
            <p className="text-sm text-gray-600">{reservation.customerName}</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t text-center text-xs text-gray-500">
        <p>{l.footer}</p>
        <p className="mt-1">{settings.companyName} - {settings.address}, {settings.city} - {settings.phone}</p>
      </div>
    </div>
  );
};

export default ContractPDFPreview;
