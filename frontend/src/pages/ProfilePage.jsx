import { useState } from 'react'
import { KeyRound, User } from 'lucide-react'
import { changePassword, updateProfile } from '../api/profileApi.js'
import AlertBanner from '../components/AlertBanner.jsx'
import Navbar from '../components/Navbar.jsx'
import { MIN_PASSWORD_LENGTH } from '../constants.js'
import { useAuth } from '../hooks/useAuth.js'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()

  const [name, setName] = useState(user?.name ?? '')
  const [nameError, setNameError] = useState('')
  const [profileFeedback, setProfileFeedback] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordFeedback, setPasswordFeedback] = useState(null)
  const [savingPassword, setSavingPassword] = useState(false)

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setProfileFeedback(null)
    const trimmed = name.trim()
    if (!trimmed) {
      setNameError('Name is required')
      return
    }
    setNameError('')
    setSavingProfile(true)
    try {
      const updated = await updateProfile({ name: trimmed })
      updateUser(updated)
      setName(updated.name)
      setProfileFeedback({ variant: 'success', message: 'Profile updated.' })
    } catch (err) {
      const serverName = err?.response?.data?.name
      setNameError(
        (Array.isArray(serverName) ? serverName[0] : serverName) ||
          err?.response?.data?.detail ||
          'Failed to update profile.',
      )
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    setPasswordFeedback(null)
    const nextErrors = {}
    if (!currentPassword) {
      nextErrors.current_password = 'Current password is required'
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.new_password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirm_password = 'Passwords do not match'
    }
    if (Object.keys(nextErrors).length > 0) {
      setPasswordErrors(nextErrors)
      return
    }

    setPasswordErrors({})
    setSavingPassword(true)
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordFeedback({ variant: 'success', message: 'Password updated.' })
    } catch (err) {
      const data = err?.response?.data || {}
      const mapped = {}
      if (data.current_password) {
        mapped.current_password = Array.isArray(data.current_password)
          ? data.current_password[0]
          : data.current_password
      }
      if (data.new_password) {
        mapped.new_password = Array.isArray(data.new_password)
          ? data.new_password[0]
          : data.new_password
      }
      if (Object.keys(mapped).length > 0) {
        setPasswordErrors(mapped)
      } else {
        setPasswordFeedback({
          variant: 'error',
          message: data.detail || 'Unable to change password.',
        })
      }
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Account details</h2>
          </div>

          <dl className="mb-5 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-500">Email</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{user?.email}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Role</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{user?.role}</dd>
            </div>
          </dl>

          {profileFeedback && (
            <div className="mb-4">
              <AlertBanner
                variant={profileFeedback.variant}
                message={profileFeedback.message}
                onDismiss={() => setProfileFeedback(null)}
              />
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              {nameError && <p className="mt-1 text-xs text-red-600">{nameError}</p>}
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900">Security</h2>
          </div>

          {passwordFeedback && (
            <div className="mb-4">
              <AlertBanner
                variant={passwordFeedback.variant}
                message={passwordFeedback.message}
                onDismiss={() => setPasswordFeedback(null)}
              />
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="current-password" className="block text-sm font-medium text-slate-700">
                Current password
              </label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              {passwordErrors.current_password && (
                <p className="mt-1 text-xs text-red-600">{passwordErrors.current_password}</p>
              )}
            </div>

            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-slate-700">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              {passwordErrors.new_password && (
                <p className="mt-1 text-xs text-red-600">{passwordErrors.new_password}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-700">
                Confirm new password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              {passwordErrors.confirm_password && (
                <p className="mt-1 text-xs text-red-600">{passwordErrors.confirm_password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingPassword ? 'Updating...' : 'Change password'}
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}
