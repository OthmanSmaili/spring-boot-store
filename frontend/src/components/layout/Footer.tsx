import { Link } from 'react-router-dom'
import { Instagram, Twitter, Facebook, Mail, Phone } from 'lucide-react'
import { useSettings } from '../../hooks/useSettings'

export default function Footer() {
  const { data: settings } = useSettings()

  return (
    <footer className="border-t border-gray-800 bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <p className="text-xl font-bold text-white">{settings?.storeName ?? 'Store'}</p>
            {settings?.tagline && (
              <p className="mt-2 text-sm text-gray-400">{settings.tagline}</p>
            )}
            {settings?.aboutText && (
              <p className="mt-3 text-sm text-gray-400">{settings.aboutText}</p>
            )}
            <div className="mt-4 flex gap-3">
              {settings?.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  <Instagram size={20} />
                </a>
              )}
              {settings?.twitterUrl && (
                <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  <Twitter size={20} />
                </a>
              )}
              {settings?.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  <Facebook size={20} />
                </a>
              )}
            </div>
          </div>

          {/* Links */}
          <div>
            <p className="mb-3 font-semibold text-white">Quick Links</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/products" className="hover:text-white">Products</Link></li>
              <li><Link to="/cart" className="hover:text-white">Cart</Link></li>
              <li><Link to="/account" className="hover:text-white">Account</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="mb-3 font-semibold text-white">Contact</p>
            <ul className="space-y-2 text-sm">
              {settings?.contactEmail && (
                <li className="flex items-center gap-2">
                  <Mail size={14} />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings?.contactPhone && (
                <li className="flex items-center gap-2">
                  <Phone size={14} />
                  <span>{settings.contactPhone}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          {settings?.footerText ?? `© ${new Date().getFullYear()} ${settings?.storeName ?? 'Store'}. All rights reserved.`}
        </div>
      </div>
    </footer>
  )
}
