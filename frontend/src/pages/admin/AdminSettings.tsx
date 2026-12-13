import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { getSettings, updateSettings } from '../../api/settings'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import type { StoreSettings } from '../../types'

const FONTS = ['Inter', 'Poppins', 'Lato', 'Roboto', 'Playfair Display']

const ColorField = ({
  label,
  name,
  register,
  watch,
}: {
  label: string
  name: keyof StoreSettings
  register: ReturnType<typeof useForm<StoreSettings>>['register']
  watch: ReturnType<typeof useForm<StoreSettings>>['watch']
}) => {
  const val = (watch(name) as string) || '#000000'
  return (
    <div className="flex items-center gap-3">
      <input type="color" value={val} {...register(name)} className="h-10 w-12 cursor-pointer rounded border border-gray-300 p-0.5" />
      <div className="flex-1">
        <Input label={label} value={val} {...register(name)} />
      </div>
    </div>
  )
}

export default function AdminSettings() {
  const { data: settings, isLoading } = useQuery({ queryKey: ['settings'], queryFn: getSettings })
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm<StoreSettings>()

  useEffect(() => {
    if (settings) reset(settings)
  }, [settings, reset])

  const watched = watch()

  const onSubmit = async (data: StoreSettings) => {
    try {
      await updateSettings(data)
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      showToast('Settings saved!', 'success')
      // Apply theme changes immediately
      const root = document.documentElement
      if (data.primaryColor) root.style.setProperty('--color-primary', data.primaryColor)
      if (data.secondaryColor) root.style.setProperty('--color-secondary', data.secondaryColor)
      if (data.accentColor) root.style.setProperty('--color-accent', data.accentColor)
      if (data.backgroundColor) root.style.setProperty('--color-background', data.backgroundColor)
      if (data.textColor) root.style.setProperty('--color-text', data.textColor)
      if (data.fontFamily) root.style.setProperty('--font-family', data.fontFamily)
    } catch {
      showToast('Failed to save settings', 'error')
    }
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Store Settings</h1>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Branding */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Branding</h2>
            <div className="space-y-4">
              <Input label="Store Name" {...register('storeName')} />
              <Input label="Tagline" {...register('tagline')} />
              <Input label="Logo URL" type="url" placeholder="https://…" {...register('logoUrl')} />
              {watched.logoUrl && (
                <img src={watched.logoUrl} alt="logo preview" className="h-12 w-auto rounded border object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
              )}
              <Input label="Favicon URL" type="url" placeholder="https://…" {...register('faviconUrl')} />
            </div>
          </section>

          {/* Colors */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Colors</h2>
            <div className="space-y-4">
              <ColorField label="Primary Color" name="primaryColor" register={register} watch={watch} />
              <ColorField label="Secondary Color" name="secondaryColor" register={register} watch={watch} />
              <ColorField label="Accent Color" name="accentColor" register={register} watch={watch} />
              <ColorField label="Background Color" name="backgroundColor" register={register} watch={watch} />
              <ColorField label="Text Color" name="textColor" register={register} watch={watch} />
            </div>
          </section>

          {/* Typography */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Typography</h2>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Font Family</label>
              <select
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                {...register('fontFamily')}
              >
                {FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
                ))}
              </select>
            </div>
          </section>

          {/* Homepage */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Homepage</h2>
            <div className="space-y-4">
              <Input label="Hero Title" {...register('heroTitle')} />
              <Input label="Hero Subtitle" {...register('heroSubtitle')} />
              <Input label="Hero Image URL" type="url" placeholder="https://…" {...register('heroImageUrl')} />
              {watched.heroImageUrl && (
                <img src={watched.heroImageUrl} alt="hero preview" className="h-32 w-full rounded-lg border object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
              )}
            </div>
          </section>

          {/* Contact & Social */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Contact & Social</h2>
            <div className="space-y-4">
              <Input label="Contact Email" type="email" {...register('contactEmail')} />
              <Input label="Contact Phone" {...register('contactPhone')} />
              <Input label="Instagram URL" type="url" placeholder="https://instagram.com/…" {...register('instagramUrl')} />
              <Input label="Twitter URL" type="url" placeholder="https://twitter.com/…" {...register('twitterUrl')} />
              <Input label="Facebook URL" type="url" placeholder="https://facebook.com/…" {...register('facebookUrl')} />
            </div>
          </section>

          {/* Footer */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Footer</h2>
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">About Text</label>
                <textarea rows={3} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" {...register('aboutText')} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Footer Text</label>
                <textarea rows={2} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" {...register('footerText')} />
              </div>
            </div>
          </section>

          {/* Currency */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Currency</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Currency Code" placeholder="USD" {...register('currency')} />
              <Input label="Currency Symbol" placeholder="$" {...register('currencySymbol')} />
            </div>
          </section>

          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            Save Settings
          </Button>
        </form>

        {/* Live Preview */}
        <div className="hidden xl:block">
          <div className="sticky top-6">
            <p className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">Live Preview</p>
            <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
              {/* Preview Navbar */}
              <div
                className="flex h-12 items-center gap-3 border-b px-4 bg-white"
                style={{ borderColor: '#e5e7eb' }}
              >
                {watched.logoUrl ? (
                  <img src={watched.logoUrl} alt="" className="h-6 w-auto" onError={(e) => (e.currentTarget.style.display = 'none')} />
                ) : (
                  <span className="font-bold text-sm" style={{ color: watched.primaryColor ?? 'var(--color-primary)' }}>
                    {watched.storeName || 'Store Name'}
                  </span>
                )}
                <div className="ml-auto flex gap-2">
                  <div className="h-2 w-16 rounded bg-gray-200"></div>
                  <div className="h-2 w-8 rounded" style={{ backgroundColor: watched.primaryColor ?? 'var(--color-primary)' }}></div>
                </div>
              </div>

              {/* Preview Hero */}
              <div
                className="flex flex-col items-center justify-center px-4 py-8 text-center text-white"
                style={
                  watched.heroImageUrl
                    ? {
                        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)), url(${watched.heroImageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : {
                        background: `linear-gradient(135deg, ${watched.primaryColor ?? '#2563eb'} 0%, ${watched.secondaryColor ?? '#64748b'} 100%)`,
                      }
                }
              >
                <h3 className="text-lg font-bold">{watched.heroTitle || 'Hero Title'}</h3>
                <p className="mt-1 text-sm opacity-80">{watched.heroSubtitle || 'Hero subtitle text'}</p>
                <div
                  className="mt-3 rounded-lg px-4 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'white',
                    color: watched.primaryColor ?? 'var(--color-primary)',
                  }}
                >
                  Shop Now
                </div>
              </div>

              {/* Preview Footer hint */}
              <div className="bg-gray-900 px-4 py-3 text-xs text-gray-400 text-center">
                {watched.footerText || `© ${new Date().getFullYear()} ${watched.storeName || 'Store'}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
