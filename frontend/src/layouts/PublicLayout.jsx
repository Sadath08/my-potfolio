import React from 'react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'

export function PublicLayout({ profile, sections, theme, toggleTheme, children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <Navbar
        profile={profile}
        sections={sections}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main className="flex-1">{children}</main>
      <Footer profile={profile} />
    </div>
  )
}
