import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AdminLayout from '@/components/layout/AdminLayout';
import FileUpload from '@/components/ui/FileUpload';
import { useStore } from '@/stores/useStore';
import { SiteSettings } from '@/types';

type SaveState = 'idle' | 'saving' | 'success' | 'error';

/**
 * Admin Settings Page - API Ready
 * 
 * All settings changes are stored in state and ready for Laravel API persistence.
 * Color changes apply immediately to the UI for live preview.
 * 
 * API Endpoints (Laravel):
 * - PUT /api/admin/settings - Update all settings
 * - POST /api/admin/settings/logo - Upload logo
 */
const AdminSettingsPage = () => {
  const { t } = useTranslation();
  const { settings, updateSettings } = useStore();
  const [localSettings, setLocalSettings] = useState<SiteSettings>(settings);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>(settings.logo);

  // Sync local settings with store when store updates
  useEffect(() => {
    setLocalSettings(settings);
    setLogoPreview(settings.logo);
  }, [settings]);

  // Apply color changes immediately for live preview
  const handleColorChange = useCallback((key: 'primaryColor' | 'secondaryColor', value: string) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));

    // Apply to CSS variables for live preview
    const root = document.documentElement;
    if (key === 'primaryColor') {
      // Convert hex to HSL for CSS variable
      const hsl = hexToHSL(value);
      root.style.setProperty('--primary', `${hsl.h} ${hsl.s}% ${hsl.l}%`);
    }
  }, []);

  // Handle logo file upload — sends to backend immediately
  const handleLogoUpload = useCallback(async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setLogoFile(file);

      // Immediately upload to backend
      try {
        const { default: api } = await import('@/lib/axios');
        const form = new FormData();
        form.append('logo', file);
        const res = await api.post('/settings/logo', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const serverUrl = res.data?.data?.logo || res.data?.logo;
        const fullUrl = serverUrl?.startsWith('http')
          ? serverUrl
          : `http://127.0.0.1:8000${serverUrl}`;
        setLogoPreview(fullUrl);
        setLocalSettings(prev => ({ ...prev, logo: fullUrl }));
        updateSettings({ logo: fullUrl });
      } catch (err) {
        console.error('Logo upload failed', err);
        // Fallback to local preview
        const preview = URL.createObjectURL(file);
        setLogoPreview(preview);
      }
    }
  }, [updateSettings]);

  /**
   * Save settings via real API call
   */
  const handleSave = async () => {
    setSaveState('saving');

    try {
      const { default: api } = await import('@/lib/axios');
      await api.put('/settings', {
        company_name: localSettings.companyName,
        primary_color: localSettings.primaryColor,
        secondary_color: localSettings.secondaryColor,
        phone: localSettings.phone,
        whatsapp: localSettings.whatsapp,
        email: localSettings.email,
        address: localSettings.address,
        city: localSettings.city,
        working_hours: localSettings.workingHours,
        facebook: localSettings.facebook,
        instagram: localSettings.instagram,
        twitter: localSettings.twitter,
        default_language: localSettings.defaultLanguage,
        contract_terms: localSettings.contractTerms,
      });

      updateSettings(localSettings);
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 3000);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold">{t('admin.settings.title')}</h1>
            <p className="text-muted-foreground">
              Customize your rental agency branding
              <span className="ml-2 text-xs text-primary/60">• Ready for Laravel API</span>
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saveState === 'saving'}
            className="bg-primary hover:bg-primary-dark text-primary-foreground min-w-[140px]"
          >
            {saveState === 'saving' && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {saveState === 'success' && <CheckCircle className="h-4 w-4 mr-2" />}
            {saveState === 'error' && <AlertCircle className="h-4 w-4 mr-2" />}
            {saveState === 'idle' && <Save className="h-4 w-4 mr-2" />}
            {saveState === 'saving' ? 'Saving...' :
              saveState === 'success' ? 'Saved!' :
                saveState === 'error' ? 'Error' : t('common.save')}
          </Button>
        </div>

        {/* Branding */}
        <Card className="bg-dark-800 border-border/50">
          <CardHeader>
            <CardTitle>{t('admin.settings.branding')}</CardTitle>
            <CardDescription>
              In consideration for backend API persistence (Laravel)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={localSettings.companyName}
                onChange={e => setLocalSettings({ ...localSettings, companyName: e.target.value })}
                className="bg-dark-700"
              />
            </div>

            {/* Logo Upload */}
            <div className="space-y-4">
              <Label>{t('admin.settings.logo')}</Label>

              {/* Current Logo Preview */}
              {logoPreview && (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-dark-700/50 border border-border/30">
                  <img
                    src={logoPreview}
                    alt="Current logo"
                    className="h-16 w-auto object-contain rounded-lg bg-dark-600 p-2"
                  />
                  <div>
                    <p className="text-sm font-medium">Current Logo</p>
                    <p className="text-xs text-muted-foreground">Click below to change</p>
                  </div>
                </div>
              )}

              <FileUpload
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                maxSize={2}
                onFilesChange={handleLogoUpload}
                description="PNG, JPG, SVG, or WEBP (max 2MB)"
              />
            </div>

            {/* Color Settings with Live Preview */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('admin.settings.primaryColor')}</Label>
                <div className="flex gap-2">
                  <div className="relative">
                    <Input
                      type="color"
                      value={localSettings.primaryColor}
                      onChange={e => handleColorChange('primaryColor', e.target.value)}
                      className="w-14 h-10 p-1 bg-dark-700 cursor-pointer"
                    />
                  </div>
                  <Input
                    value={localSettings.primaryColor}
                    onChange={e => handleColorChange('primaryColor', e.target.value)}
                    className="bg-dark-700 font-mono"
                    placeholder="#2563EB"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Changes apply immediately</p>
              </div>
              <div className="space-y-2">
                <Label>{t('admin.settings.secondaryColor')}</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={localSettings.secondaryColor}
                    onChange={e => setLocalSettings({ ...localSettings, secondaryColor: e.target.value })}
                    className="w-14 h-10 p-1 bg-dark-700 cursor-pointer"
                  />
                  <Input
                    value={localSettings.secondaryColor}
                    onChange={e => setLocalSettings({ ...localSettings, secondaryColor: e.target.value })}
                    className="bg-dark-700 font-mono"
                    placeholder="#0F172A"
                  />
                </div>
              </div>
            </div>

            {/* Live Preview Box */}
            <div className="p-4 rounded-xl border border-border/30 bg-dark-700/30">
              <p className="text-sm text-muted-foreground mb-3">Live Preview</p>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg"
                  style={{ backgroundColor: localSettings.primaryColor }}
                />
                <div
                  className="w-10 h-10 rounded-lg"
                  style={{ backgroundColor: localSettings.secondaryColor }}
                />
                <Button
                  size="sm"
                  style={{
                    backgroundColor: localSettings.primaryColor,
                    color: '#fff'
                  }}
                >
                  Sample Button
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Default Language</Label>
              <Select
                value={localSettings.defaultLanguage}
                onValueChange={v => setLocalSettings({ ...localSettings, defaultLanguage: v as any })}
              >
                <SelectTrigger className="bg-dark-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card">
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="bg-dark-800 border-border/50">
          <CardHeader>
            <CardTitle>{t('admin.settings.contactInfo')}</CardTitle>
            <CardDescription>
              In consideration for backend API persistence (Laravel)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('contact.phone')}</Label>
                <Input
                  value={localSettings.phone}
                  onChange={e => setLocalSettings({ ...localSettings, phone: e.target.value })}
                  className="bg-dark-700"
                  placeholder="+212 6XX XXX XXX"
                />
              </div>
              <div className="space-y-2">
                <Label>WhatsApp</Label>
                <Input
                  value={localSettings.whatsapp}
                  onChange={e => setLocalSettings({ ...localSettings, whatsapp: e.target.value })}
                  className="bg-dark-700"
                  placeholder="+212 6XX XXX XXX"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('contact.email')}</Label>
              <Input
                type="email"
                value={localSettings.email}
                onChange={e => setLocalSettings({ ...localSettings, email: e.target.value })}
                className="bg-dark-700"
                placeholder="contact@example.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('contact.address')}</Label>
                <Input
                  value={localSettings.address}
                  onChange={e => setLocalSettings({ ...localSettings, address: e.target.value })}
                  className="bg-dark-700"
                />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={localSettings.city}
                  onChange={e => setLocalSettings({ ...localSettings, city: e.target.value })}
                  className="bg-dark-700"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('contact.workingHours')}</Label>
              <Input
                value={localSettings.workingHours}
                onChange={e => setLocalSettings({ ...localSettings, workingHours: e.target.value })}
                placeholder="08:00 - 20:00"
                className="bg-dark-700"
              />
            </div>
          </CardContent>
        </Card>

        {/* Social Links */}
        <Card className="bg-dark-800 border-border/50">
          <CardHeader>
            <CardTitle>{t('admin.settings.socialLinks')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Facebook</Label>
              <Input
                value={localSettings.facebook}
                onChange={e => setLocalSettings({ ...localSettings, facebook: e.target.value })}
                placeholder="https://facebook.com/..."
                className="bg-dark-700"
              />
            </div>
            <div className="space-y-2">
              <Label>Instagram</Label>
              <Input
                value={localSettings.instagram}
                onChange={e => setLocalSettings({ ...localSettings, instagram: e.target.value })}
                placeholder="https://instagram.com/..."
                className="bg-dark-700"
              />
            </div>
            <div className="space-y-2">
              <Label>Twitter</Label>
              <Input
                value={localSettings.twitter}
                onChange={e => setLocalSettings({ ...localSettings, twitter: e.target.value })}
                placeholder="https://twitter.com/..."
                className="bg-dark-700"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contract Terms */}
        <Card className="bg-dark-800 border-border/50">
          <CardHeader>
            <CardTitle>Contract Terms</CardTitle>
            <CardDescription>
              Default contract text for each language (used in PDF generation)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>English Terms</Label>
              <Textarea
                value={localSettings.contractTerms?.en || ''}
                onChange={e => setLocalSettings({
                  ...localSettings,
                  contractTerms: {
                    ...localSettings.contractTerms,
                    en: e.target.value,
                    fr: localSettings.contractTerms?.fr || '',
                    ar: localSettings.contractTerms?.ar || ''
                  }
                })}
                className="bg-dark-700 min-h-[100px]"
                placeholder="Enter rental terms and conditions in English..."
              />
            </div>
            <div className="space-y-2">
              <Label>French Terms</Label>
              <Textarea
                value={localSettings.contractTerms?.fr || ''}
                onChange={e => setLocalSettings({
                  ...localSettings,
                  contractTerms: {
                    ...localSettings.contractTerms,
                    en: localSettings.contractTerms?.en || '',
                    fr: e.target.value,
                    ar: localSettings.contractTerms?.ar || ''
                  }
                })}
                className="bg-dark-700 min-h-[100px]"
                placeholder="Saisir les termes et conditions en français..."
              />
            </div>
            <div className="space-y-2">
              <Label>Arabic Terms</Label>
              <Textarea
                value={localSettings.contractTerms?.ar || ''}
                onChange={e => setLocalSettings({
                  ...localSettings,
                  contractTerms: {
                    ...localSettings.contractTerms,
                    en: localSettings.contractTerms?.en || '',
                    fr: localSettings.contractTerms?.fr || '',
                    ar: e.target.value
                  }
                })}
                className="bg-dark-700 min-h-[100px] text-right"
                dir="rtl"
                placeholder="أدخل الشروط والأحكام بالعربية..."
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

// Helper function to convert hex to HSL
function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 217, s: 91, l: 60 };

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default AdminSettingsPage;
