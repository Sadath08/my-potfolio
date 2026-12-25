import React from 'react'
import { HeroSection } from '../components/HeroSection'
import { AboutSection } from '../components/AboutSection'
import { SkillsSection } from '../components/SkillsSection'
import { ProjectsSection } from '../components/ProjectsSection'
import { ExperienceSection, EducationSection } from '../components/TimelineSections'
import {
  CertificationsSection,
  PublicationsSection,
  ResumeSection,
} from '../components/CredentialsSections'
import { ContactSection } from '../components/ContactSection'
import { useDocumentMeta } from '../hooks/useApp'
import { resolveAssetUrl } from '../services/api'

export function HomePage({ portfolio, theme = 'dark' }) {
  const {
    profile,
    sections = [],
    skills = [],
    projects = [],
    experiences = [],
    education = [],
    certifications = [],
    publications = [],
    resume,
  } = portfolio || {}

  useDocumentMeta({
    title: profile?.seo_title || `${profile?.name || 'Portfolio'} — ${profile?.title || 'Technology Professional'}`,
    description: profile?.seo_description || profile?.supporting_text,
    ogImage: resolveAssetUrl(profile?.og_image_url || profile?.profile_image_url),
  })

  const sectionOrder = sections.length
    ? [...sections].sort((a, b) => a.display_order - b.display_order)
    : [
        { key: 'hero', is_visible: true },
        { key: 'about', is_visible: true },
        { key: 'skills', is_visible: true },
        { key: 'projects', is_visible: true },
        { key: 'experience', is_visible: true },
        { key: 'education', is_visible: true },
        { key: 'certifications', is_visible: true },
        { key: 'publications', is_visible: true },
        { key: 'resume', is_visible: true },
        { key: 'contact', is_visible: true },
      ]

  const renderSection = (key) => {
    switch (key) {
      case 'hero':
        return <HeroSection key="hero" profile={profile} resume={resume} theme={theme} />
      case 'about':
        return <AboutSection key="about" profile={profile} />
      case 'skills':
        return <SkillsSection key="skills" skills={skills} />
      case 'projects':
        return <ProjectsSection key="projects" projects={projects} />
      case 'experience':
        return <ExperienceSection key="experience" experiences={experiences} />
      case 'education':
        return <EducationSection key="education" education={education} />
      case 'certifications':
        return <CertificationsSection key="certifications" certifications={certifications} />
      case 'publications':
        return <PublicationsSection key="publications" publications={publications} />
      case 'resume':
        return <ResumeSection key="resume" resume={resume} />
      case 'contact':
        return <ContactSection key="contact" profile={profile} />
      default:
        return null
    }
  }

  return <>{sectionOrder.filter((s) => s.is_visible).map((s) => renderSection(s.key))}</>
}
