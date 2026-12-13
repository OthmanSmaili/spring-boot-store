import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useForm, type UseFormRegister, type UseFormSetValue } from 'react-hook-form'
import { updateSettings } from '../../api/settings'
import { apiErrorMessage } from '../../api/client'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import type { StoreSettings } from '../../types'

// Must match the allow-list in StoreSettingsDto on the backend.
const FONTS = ['Inter', 'Poppins', 'Lato', 'Roboto', 'Playfair Display']
const ALL_FONTS_URL = `https://fonts.googleapis.com/css2?${FONTS.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;700`).join('&')}&display=swap`
const HEX = /^#[0-9a-fA-F]{6}$/
const URL_RULE = { pattern: { value: /^(https?:\/\/\S+)?$/, message: 'Must start with http:// or https://' } }

type ColorKey = 'primaryColor' | 'secondaryColor' | 'accentColor' | 'backgroundColor' | 'textColor'

function ColorField({ label, name, value, error, register, setValue }: {
  label: string
  name: ColorKey
  value: string | null
  error?: string
  register: UseFormRegister<StoreSettings>
  setValue: UseFormSetValue<StoreSettings>
}) {
  return (
    <div className="flex items-end gap-3">
      <input
        type="color"
        aria-label={`${label} picker`}
        value={value && HEX.test(value) ? value : '#000000'}
        onChange={(e) => setValue(name, e.target.value, { shouldDirty: true, shouldValidate: true })}
        className="h-10 w-12 shrink-0 cursor-pointer rounded border border-gray-300 p-0.5"
      />
      <div className="flex-1">
        <Input
          label={label}
          error={error}
          {...register(name, { pattern: { value: HEX, message: 'Use a hex color like #2563eb' } })}
        />
      </div>
    </div>
  )
}

export default function AdminSettings() {
  const { data: settings, isLoading } = useSettings()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const { register, handleSubmit, reset, watch, setValue, formState: { isSubmitting, isDirty, errors } } =
    useForm<StoreSettings>()

  useEffect(() => {
    if (settings) reset(settings)
  }, [settings, reset])

  // Load every offered font on this page only, so the dropdown and preview can show them.
  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = ALL_FONTS_URL
    document.head.appendChild(link)
    return () => link.remove()
  }, [])

  const watched = watch()

  const onSubmit = async (data: StoreSettings) => {
    try {
      const saved = await updateSettings(data)
      // Updating the shared query re-applies the theme app-wide via useApplySettings.
      queryClient.setQueryData(['settings'], saved)
      showToast('Settings saved!', 'success')
    } catch (e) {
      showToast(apiErrorMessage(e, 'Failed to save settings'), 'error')
    }
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  const colorProps = { register, setValue }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Store Settings</h1>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Branding</h2>
            <div className="space-y-4">
              <Input label="Store Name" {...register('storeName', { required: 'Store name is required', maxLength: 255 })} error={errors.storeName?.message} />
              <Input label="Tagline" {...register('tagline')} />
              <Input label="Logo URL" type="url" placeholder="https://…" error={errors.logoUrl?.message} {...register('logoUrl', URL_RULE)} />
              {watched.logoUrl && (
                <img src={watched.logoUrl} alt="Logo preview" className="h-12 w-auto rounded border object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
              )}
              <Input label="Favicon URL" type="url" placeholder="https://…" error={errors.faviconUrl?.message} {...register('faviconUrl', URL_RULE)} />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Colors</h2>
            <div className="space-y-4">
              <ColorField label="Primary Color" name="primaryColor" value={watched.primaryColor} error={errors.primaryColor?.message} {...colorProps} />
              <ColorField label="Secondary Color" name="secondaryColor" value={watched.secondaryColor} error={errors.secondaryColor?.message} {...colorProps} />
              <ColorField label="Accent Color" name="accentColor" value={watched.accentColor} error={errors.accentColor?.message} {...colorProps} />
              <ColorField label="Background Color" name="backgroundColor" value={watched.backgroundColor} error={errors.backgroundColor?.message} {...colorProps} />
              <ColorField label="Text Color" name="textColor" value={watched.textColor} error={errors.textColor?.message} {...colorProps} />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Typography</h2>
            <div className="flex flex-col gap-1">
              <label htmlFor="font-family" className="text-sm font-medium text-gray-700">Font Family</label>
              <select
                id="font-family"
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                {...register('fontFamily')}
              >
                {FONTS.map((f) => (
                  <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>
                ))}
              </select>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Homepage</h2>
            <div className="space-y-4">
              <Input label="Hero Title" {...register('heroTitle')} />
              <Input label="Hero Subtitle" {...register('heroSubtitle')} />
              <Input label="Hero Image URL" type="url" placeholder="https://…" error={errors.heroImageUrl?.message} {...register('heroImageUrl', URL_RULE)} />
              {watched.heroImageUrl && (
                <img src={watched.heroImageUrl} alt="Hero preview" className="h-32 w-full rounded-lg border object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
              )}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Contact & Social</h2>
            <div className="space-y-4">
              <Input label="Contact Email" type="email" {...register('contactEmail')} />
              <Input label="Contact Phone" {...register('contactPhone')} />
              <Input label="Instagram URL" type="url" placeholder="https://instagram.com/…" error={errors.instagramUrl?.message} {...register('instagramUrl', URL_RULE)} />
              <Input label="Twitter URL" type="url" placeholder="https://twitter.com/…" error={errors.twitterUrl?.message} {...register('twitterUrl', URL_RULE)} />
              <Input label="Facebook URL" type="url" placeholder="https://facebook.com/…" error={errors.facebookUrl?.message} {...register('facebookUrl', URL_RULE)} />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Footer</h2>
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="about-text" className="text-sm font-medium text-gray-700">About Text</label>
                <textarea id="about-text" rows={3} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" {...register('aboutText')} />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="footer-text" className="text-sm font-medium text-gray-700">Footer Text</label>
                <textarea id="footer-text" rows={2} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" {...register('footerText')} />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">Currency</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Currency Code" placeholder="USD" {...register('currency', { maxLength: 10 })} />
              <Input label="Currency Symbol" placeholder="$" {...register('currencySymbol', { maxLength: 5 })} />
            </div>
          </section>

          <Button type="submit" size="lg" isLoading={isSubmitting} disabled={!isDirty} className="w-full">
            {isDirty ? 'Save Settings' : 'No unsaved changes'}
          </Button>
        </form>

        <div className="hidden xl:block">
          <div className="sticky top-6">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Live Preview</p>
            <div
              className="overflow-hidden rounded-xl border border-gray-200 shadow-sm"
              style={{ fontFamily: `"${watched.fontFamily || 'Inter'}", sans-serif`, backgroundColor: watched.backgroundColor ?? undefined, color: watched.textColor ?? undefined }}
            >
              <div className="flex h-12 items-center gap-3 border-b border-gray-200 bg-white px-4">
                {watched.logoUrl ? (
                  <img src={watched.logoUrl} alt="" className="h-6 w-auto" onError={(e) => (e.currentTarget.style.display = 'none')} />
                ) : (
                  <span className="text-sm font-bold" style={{ color: watched.primaryColor ?? undefined }}>
                    {watched.storeName || 'Store Name'}
                  </span>
                )}
                <div className="ml-auto flex gap-2">
                  <div className="h-2 w-16 rounded bg-gray-200" />
                  <div className="h-2 w-8 rounded" style={{ backgroundColor: watched.primaryColor ?? undefined }} />
                </div>
              </div>

              <div
                className="flex flex-col items-center justify-center px-4 py-8 text-center text-white"
                style={
                  watched.heroImageUrl
                    ? {
                        backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)), url(${JSON.stringify(watched.heroImageUrl)})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : { background: `linear-gradient(135deg, ${watched.primaryColor} 0%, ${watched.secondaryColor} 100%)` }
                }
              >
                <h3 className="text-lg font-bold">{watched.heroTitle || 'Hero Title'}</h3>
                <p className="mt-1 text-sm opacity-80">{watched.heroSubtitle || 'Hero subtitle text'}</p>
                <div className="mt-3 rounded-lg bg-white px-4 py-1.5 text-xs font-medium" style={{ color: watched.primaryColor ?? undefined }}>
                  Shop Now
                </div>
              </div>

              <div className="p-4">
                <div className="w-40 rounded-lg border border-gray-200 bg-white p-3">
                  <div className="mb-2 h-16 rounded bg-gray-100" />
                  <p className="text-xs font-semibold text-gray-900">Sample product</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: watched.primaryColor ?? undefined }}>
                      {watched.currencySymbol || '$'}9.99
                    </span>
                    <span className="rounded px-2 py-0.5 text-[10px] text-white" style={{ backgroundColor: watched.primaryColor ?? undefined }}>
                      Add
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900 px-4 py-3 text-center text-xs text-gray-400">
                {watched.footerText || `© ${new Date().getFullYear()} ${watched.storeName || 'Store'}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
