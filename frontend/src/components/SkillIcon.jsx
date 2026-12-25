import React from 'react'
import {
  Atom,
  BarChart3,
  BrainCircuit,
  Braces,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Lock,
  Network,
  Palette,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react'

const ICON_MAP = {
  Atom,
  BarChart3,
  BrainCircuit,
  Braces,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Lock,
  Network,
  Palette,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Wrench,
}

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP)

export function SkillIcon({ name, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[name] || Code2
  return <Icon className={className} />
}
