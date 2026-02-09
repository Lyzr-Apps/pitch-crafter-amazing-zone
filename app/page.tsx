'use client'

import { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import parseLLMJson from '@/lib/jsonParser'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FiFileText, FiDownload, FiCopy, FiRefreshCw, FiChevronDown, FiChevronUp, FiAlertCircle, FiCheck, FiLoader, FiUsers, FiTarget, FiTrendingUp, FiLayers, FiDollarSign, FiArrowRight } from 'react-icons/fi'
import { HiOutlinePresentationChartBar, HiOutlineSparkles, HiOutlineBuildingOffice2, HiOutlineCog6Tooth } from 'react-icons/hi2'

// --- Types ---
interface Slide {
  slide_number: number
  title: string
  key_points: string[]
  content: string
  speaker_notes: string
}

interface PresentationData {
  company_name: string
  industry: string
  slides: Slide[]
}

interface FormData {
  companyName: string
  industry: string
  keyContacts: string
  painPoints: string
  meetingObjectives: string
  productFocus: string
}

const AGENT_ID = '698a1d6e0769219591839aad'

const INDUSTRY_OPTIONS = [
  'Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail',
  'Energy', 'Automotive', 'Telecom', 'Education', 'Real Estate', 'Other'
]

const SLIDE_ICONS: Record<number, React.ReactNode> = {
  1: <FiFileText className="w-4 h-4" />,
  2: <FiAlertCircle className="w-4 h-4" />,
  3: <FiLayers className="w-4 h-4" />,
  4: <FiTrendingUp className="w-4 h-4" />,
  5: <FiDollarSign className="w-4 h-4" />,
  6: <FiArrowRight className="w-4 h-4" />,
}

// Sample data for toggle
const SAMPLE_FORM_DATA: FormData = {
  companyName: 'Acme Corp',
  industry: 'Automotive',
  keyContacts: 'John Smith - VP Operations, Sarah Lee - CTO',
  painPoints: 'Legacy ERP system causing production delays, manual quality inspection processes, lack of real-time supply chain visibility',
  meetingObjectives: 'Demonstrate how our AI-powered manufacturing platform can modernize their operations, discuss pilot program timeline',
  productFocus: 'Smart Manufacturing Suite',
}

const SAMPLE_PRESENTATION: PresentationData = {
  company_name: 'Acme Corp',
  industry: 'Automotive Manufacturing',
  slides: [
    {
      slide_number: 1,
      title: 'Executive Summary',
      key_points: [
        'Understanding Acme Corp\'s drive for operational excellence',
        'Current automotive market demands and competitive pressures',
        'Meeting objectives: Explore AI-powered modernization',
      ],
      content: 'Acme Corp is a leader among mid-size automotive manufacturers, recognized for its commitment to quality and innovation. In today\'s rapidly evolving market, operational agility and digital maturity are critical for maintaining competitive edge.\n\nToday\'s agenda:\n- Industry context and challenges\n- Pain point analysis for Acme Corp\n- How the Smart Manufacturing Suite addresses these challenges\n- Expected benefits & ROI\n- Next steps toward transformation',
      speaker_notes: 'Welcome, John, Sarah, and team. Frame the meeting around Acme Corp\'s drive to innovate and the increasing demand for digital transformation in automotive manufacturing.',
    },
    {
      slide_number: 2,
      title: 'Pain Point Analysis',
      key_points: [
        'Legacy ERP leading to production inefficiencies',
        'Manual inspections slowing throughput, risking inconsistent quality',
        'Lack of real-time supply chain insight impacting responsiveness',
      ],
      content: '1. Legacy ERP Causing Production Delays:\n   - Estimated 15-20% longer production cycle times compared to digital-first competitors.\n   - Business Impact: Missed order deadlines, higher operational costs.\n\n2. Manual Quality Inspection Processes:\n   - Manual inspections are 24% less effective at defect detection than AI-driven systems.\n   - Business Impact: Higher rework rates, potential for recalls.\n\n3. Lack of Real-Time Supply Chain Visibility:\n   - 69% of auto manufacturers cite visibility gaps as a primary cause of downtime.\n   - Business Impact: Stockouts, production stoppages.',
      speaker_notes: 'Use industry stats to amplify Acme\'s current challenges. Connect each pain point to bottom-line impacts and highlight the urgency.',
    },
    {
      slide_number: 3,
      title: 'Solution Overview',
      key_points: [
        'Cloud-based Smart Manufacturing Suite integrates seamlessly',
        'AI vision-driven quality control automates inspections',
        'Live supply chain analytics for real-time decision-making',
      ],
      content: 'Our Smart Manufacturing Suite addresses each pain point directly:\n- Replaces legacy ERP with a modular, cloud-based platform.\n- AI-powered vision systems automate inspections on the line.\n- Real-time dashboards and predictive analytics provide single-pane supply chain visibility.\n\nKey Features:\n- Plug-and-play ERP modernization\n- AI vision quality inspection module\n- Predictive maintenance\n- Real-time supply chain alerts',
      speaker_notes: 'Highlight how each suite module addresses a specific Acme pain. Emphasize automotive-tailored workflows and fast deployment.',
    },
    {
      slide_number: 4,
      title: 'Value Proposition',
      key_points: [
        'Accelerated production, fewer delays, and higher output',
        'Automated quality yields 30% fewer defects on average',
        'Supply chain transparency empowers agile operations',
      ],
      content: 'Why the Smart Manufacturing Suite is the right fit for Acme Corp:\n- Reduces average production delays by up to 18%.\n- Lowers defect rate by 25-30% via AI-powered inspection.\n- Provides 24/7 real-time supply chain data.\n- Only platform designed for mid-size automotive manufacturers.',
      speaker_notes: 'Link value metrics to each stakeholder. Use industry examples or references where available.',
    },
    {
      slide_number: 5,
      title: 'ROI Projections',
      key_points: [
        '12-15 month payback: rapid time-to-value',
        'Reduce unplanned downtime by up to 22%',
        'Potential $600K+ annual cost savings for mid-size plants',
      ],
      content: 'Expected ROI for Acme Corp:\n- Investment recovered in 12-15 months.\n- Efficiency gains: Up to 18% higher output.\n- Downtime reduction: Estimated 20-22%, worth approx. $350K annually.\n- Defect reduction savings: $200K-$300K/year.\n- Inventory holding cost reduction: $80K+.',
      speaker_notes: 'Speak to hard dollar benefits. Be prepared to walk through calculations and offer custom ROI models.',
    },
    {
      slide_number: 6,
      title: 'Next Steps & Call to Action',
      key_points: [
        'Propose a pilot focused on one key production line',
        'Agree on success metrics: downtime, quality, visibility',
        'Set post-pilot roadmap meeting with key stakeholders',
      ],
      content: 'Let\'s accelerate your smart manufacturing journey:\n1. Schedule a discovery session to define pilot scope.\n2. Launch 60-day pilot on your identified line.\n3. Review KPIs: production time, defect rates, supply chain events.\n4. Map full deployment plan based on pilot outcomes.',
      speaker_notes: 'Emphasize low-risk pilot, tailored success metrics, and full transparency. Encourage fast follow-up.',
    },
  ],
}

const EMPTY_FORM: FormData = {
  companyName: '',
  industry: '',
  keyContacts: '',
  painPoints: '',
  meetingObjectives: '',
  productFocus: '',
}

// --- Helper: parse presentation data from agent response ---
function extractPresentationData(agentResponse: any): PresentationData | null {
  try {
    if (!agentResponse?.success) return null
    const result = agentResponse?.response?.result

    // Try result.data first
    if (result?.data?.slides && Array.isArray(result.data.slides)) {
      return result.data as PresentationData
    }

    // Try result directly if it has slides
    if (result?.slides && Array.isArray(result.slides)) {
      return result as PresentationData
    }

    // Try parsing result as string
    if (typeof result === 'string') {
      const parsed = parseLLMJson(result)
      if (parsed?.slides && Array.isArray(parsed.slides)) {
        return parsed as PresentationData
      }
      if (parsed?.data?.slides && Array.isArray(parsed.data.slides)) {
        return parsed.data as PresentationData
      }
    }

    // Try parsing raw_response
    if (agentResponse?.raw_response) {
      const parsed = parseLLMJson(agentResponse.raw_response)
      if (parsed?.slides && Array.isArray(parsed.slides)) {
        return parsed as PresentationData
      }
      if (parsed?.data?.slides && Array.isArray(parsed.data.slides)) {
        return parsed.data as PresentationData
      }
    }

    // Try the entire result through parseLLMJson
    const parsed = parseLLMJson(result)
    if (parsed?.slides && Array.isArray(parsed.slides)) {
      return parsed as PresentationData
    }
    if (parsed?.data?.slides && Array.isArray(parsed.data.slides)) {
      return parsed.data as PresentationData
    }

    return null
  } catch {
    return null
  }
}

// --- Slide Card Component ---
function SlideCard({ slide, onRegenerate, isRegenerating }: {
  slide: Slide
  onRegenerate: (slideNumber: number) => void
  isRegenerating: boolean
}) {
  const [showNotes, setShowNotes] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopySlide = async () => {
    const keyPointsText = Array.isArray(slide?.key_points)
      ? slide.key_points.map((p, i) => `  ${i + 1}. ${p}`).join('\n')
      : ''
    const text = `Slide ${slide?.slide_number ?? ''}: ${slide?.title ?? ''}\n\nKey Points:\n${keyPointsText}\n\n${slide?.content ?? ''}\n\nSpeaker Notes:\n${slide?.speaker_notes ?? ''}`
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const slideIcon = SLIDE_ICONS[slide?.slide_number ?? 0] ?? <FiFileText className="w-4 h-4" />

  return (
    <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary">
              {slideIcon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs font-medium">Slide {slide?.slide_number ?? ''}</Badge>
              </div>
              <CardTitle className="text-lg mt-1 tracking-tight">{slide?.title ?? 'Untitled Slide'}</CardTitle>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={handleCopySlide} className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
              {copied ? <FiCheck className="w-4 h-4 text-green-500" /> : <FiCopy className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onRegenerate(slide?.slide_number ?? 0)} disabled={isRegenerating} className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
              <FiRefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Key Points */}
        <div className="mb-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Key Points</h4>
          <ul className="space-y-1.5">
            {Array.isArray(slide?.key_points) && slide.key_points.map((point, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                <span className="text-sm leading-relaxed">{point ?? ''}</span>
              </li>
            ))}
          </ul>
        </div>

        <Separator className="my-3" />

        {/* Content */}
        <div className="mb-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Content</h4>
          <div className="text-sm leading-relaxed text-foreground/80 whitespace-pre-line">
            {slide?.content ?? ''}
          </div>
        </div>

        {/* Speaker Notes Toggle */}
        <button onClick={() => setShowNotes(!showNotes)} className="flex items-center gap-2 text-xs font-medium text-primary hover:text-primary/80 transition-colors mt-2">
          {showNotes ? <FiChevronUp className="w-3.5 h-3.5" /> : <FiChevronDown className="w-3.5 h-3.5" />}
          Speaker Notes
        </button>
        {showNotes && (
          <div className="mt-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
            <p className="text-sm text-muted-foreground leading-relaxed italic">{slide?.speaker_notes ?? ''}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// --- Main Page ---
export default function Home() {
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM)
  const [presentation, setPresentation] = useState<PresentationData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeSlideTab, setActiveSlideTab] = useState('1')
  const [regeneratingSlide, setRegeneratingSlide] = useState<number | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [copyAllState, setCopyAllState] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handleSampleToggle = useCallback((checked: boolean) => {
    setSampleMode(checked)
    if (checked) {
      setFormData(SAMPLE_FORM_DATA)
      setPresentation(SAMPLE_PRESENTATION)
      setError(null)
      setActiveSlideTab('1')
    } else {
      setFormData(EMPTY_FORM)
      setPresentation(null)
      setError(null)
    }
  }, [])

  const handleFormChange = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!formData.companyName.trim()) {
      setError('Please enter a company name.')
      return
    }
    setLoading(true)
    setError(null)
    setPresentation(null)
    setActiveAgentId(AGENT_ID)

    const message = `Generate a pre-sales presentation for ${formData.companyName}, a company in the ${formData.industry || 'Technology'} industry. Key contacts: ${formData.keyContacts || 'Not specified'}. Pain points: ${formData.painPoints || 'Not specified'}. Meeting objectives: ${formData.meetingObjectives || 'General overview'}. Product focus: ${formData.productFocus || 'Our solution'}.`

    try {
      const agentResponse = await callAIAgent(message, AGENT_ID)
      const data = extractPresentationData(agentResponse)

      if (data && Array.isArray(data?.slides) && data.slides.length > 0) {
        setPresentation(data)
        setActiveSlideTab(String(data.slides[0]?.slide_number ?? 1))
      } else {
        setError('Unable to parse the presentation data from the agent response. Please try again.')
      }
    } catch (e) {
      setError('An error occurred while generating the presentation. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData])

  const handleRegenerateSlide = useCallback(async (slideNumber: number) => {
    if (!presentation) return
    setRegeneratingSlide(slideNumber)
    setActiveAgentId(AGENT_ID)

    const currentSlide = Array.isArray(presentation?.slides)
      ? presentation.slides.find(s => s?.slide_number === slideNumber)
      : null

    const message = `Regenerate slide ${slideNumber} ("${currentSlide?.title ?? ''}") for the pre-sales presentation for ${presentation?.company_name ?? formData.companyName}. Industry: ${presentation?.industry ?? formData.industry}. Keep the same structure with slide_number, title, key_points (array of strings), content, and speaker_notes. Return as JSON with the slide data.`

    try {
      const agentResponse = await callAIAgent(message, AGENT_ID)
      const data = extractPresentationData(agentResponse)

      if (data && Array.isArray(data?.slides) && data.slides.length > 0) {
        // Replace just the specified slide
        const newSlide = data.slides.find(s => s?.slide_number === slideNumber) ?? data.slides[0]
        if (newSlide) {
          setPresentation(prev => {
            if (!prev) return prev
            const updatedSlides = Array.isArray(prev?.slides) ? prev.slides.map(s =>
              s?.slide_number === slideNumber ? { ...newSlide, slide_number: slideNumber } : s
            ) : []
            return { ...prev, slides: updatedSlides }
          })
        }
      }
    } catch {
      // Silently fail for slide regeneration
    } finally {
      setRegeneratingSlide(null)
      setActiveAgentId(null)
    }
  }, [presentation, formData])

  const handleCopyAll = useCallback(async () => {
    if (!presentation || !Array.isArray(presentation?.slides)) return
    const allContent = presentation.slides.map(slide => {
      const kps = Array.isArray(slide?.key_points) ? slide.key_points.map((p, i) => `  ${i + 1}. ${p}`).join('\n') : ''
      return `--- Slide ${slide?.slide_number ?? ''}: ${slide?.title ?? ''} ---\n\nKey Points:\n${kps}\n\n${slide?.content ?? ''}\n\nSpeaker Notes:\n${slide?.speaker_notes ?? ''}`
    }).join('\n\n' + '='.repeat(60) + '\n\n')

    const header = `Pre-Sales Presentation: ${presentation?.company_name ?? ''}\nIndustry: ${presentation?.industry ?? ''}\n${'='.repeat(60)}\n\n`
    const success = await copyToClipboard(header + allContent)
    if (success) {
      setCopyAllState(true)
      setTimeout(() => setCopyAllState(false), 2000)
    }
  }, [presentation])

  const handleDownload = useCallback(() => {
    window.print()
  }, [])

  const slides = Array.isArray(presentation?.slides) ? presentation.slides : []

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(230, 50%, 95%) 0%, hsl(260, 45%, 94%) 40%, hsl(220, 50%, 95%) 70%, hsl(200, 45%, 94%) 100%)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-[16px] bg-white/60 border-b border-white/[0.18] shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
              <HiOutlinePresentationChartBar className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight leading-none">Pre-Sales Presentation Generator</h1>
              <p className="text-xs text-muted-foreground mt-0.5">AI-powered presentations tailored to your prospects</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {presentation && (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyAll} className="backdrop-blur-[16px] bg-white/50 border-white/[0.18] gap-1.5">
                  {copyAllState ? <FiCheck className="w-3.5 h-3.5 text-green-500" /> : <FiCopy className="w-3.5 h-3.5" />}
                  <span className="text-xs">{copyAllState ? 'Copied' : 'Copy All'}</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload} className="backdrop-blur-[16px] bg-white/50 border-white/[0.18] gap-1.5">
                  <FiDownload className="w-3.5 h-3.5" />
                  <span className="text-xs">Download PDF</span>
                </Button>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={handleSampleToggle} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Panel - Input */}
          <div className="w-full lg:w-[40%] flex-shrink-0">
            <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md sticky top-24">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <HiOutlineCog6Tooth className="w-5 h-5 text-primary" />
                  <CardTitle className="text-base tracking-tight">Prospect Details</CardTitle>
                </div>
                <CardDescription className="text-xs">Enter your prospect information to generate a tailored pre-sales presentation.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Company Name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="companyName" className="text-xs font-medium">Company Name <span className="text-destructive">*</span></Label>
                    <div className="relative">
                      <HiOutlineBuildingOffice2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="companyName" placeholder="e.g., Acme Corporation" value={formData.companyName} onChange={(e) => handleFormChange('companyName', e.target.value)} className="pl-10 backdrop-blur-[16px] bg-white/50 border-white/[0.18]" />
                    </div>
                  </div>

                  {/* Industry */}
                  <div className="space-y-1.5">
                    <Label htmlFor="industry" className="text-xs font-medium">Industry</Label>
                    <Select value={formData.industry} onValueChange={(val) => handleFormChange('industry', val)}>
                      <SelectTrigger className="backdrop-blur-[16px] bg-white/50 border-white/[0.18]">
                        <SelectValue placeholder="Select an industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRY_OPTIONS.map(ind => (
                          <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Key Contacts */}
                  <div className="space-y-1.5">
                    <Label htmlFor="keyContacts" className="text-xs font-medium">Key Contacts / Attendees</Label>
                    <Textarea id="keyContacts" placeholder="e.g., John Smith - VP Operations, Sarah Lee - CTO" value={formData.keyContacts} onChange={(e) => handleFormChange('keyContacts', e.target.value)} rows={2} className="backdrop-blur-[16px] bg-white/50 border-white/[0.18] resize-none" />
                  </div>

                  {/* Pain Points */}
                  <div className="space-y-1.5">
                    <Label htmlFor="painPoints" className="text-xs font-medium">Pain Points</Label>
                    <Textarea id="painPoints" placeholder="e.g., Legacy systems, manual processes, lack of visibility..." value={formData.painPoints} onChange={(e) => handleFormChange('painPoints', e.target.value)} rows={3} className="backdrop-blur-[16px] bg-white/50 border-white/[0.18] resize-none" />
                  </div>

                  {/* Meeting Objectives */}
                  <div className="space-y-1.5">
                    <Label htmlFor="meetingObjectives" className="text-xs font-medium">Meeting Objectives</Label>
                    <Textarea id="meetingObjectives" placeholder="e.g., Demonstrate platform capabilities, discuss pilot program..." value={formData.meetingObjectives} onChange={(e) => handleFormChange('meetingObjectives', e.target.value)} rows={2} className="backdrop-blur-[16px] bg-white/50 border-white/[0.18] resize-none" />
                  </div>

                  {/* Product Focus */}
                  <div className="space-y-1.5">
                    <Label htmlFor="productFocus" className="text-xs font-medium">Product / Solution Focus</Label>
                    <Input id="productFocus" placeholder="e.g., Smart Manufacturing Suite" value={formData.productFocus} onChange={(e) => handleFormChange('productFocus', e.target.value)} className="backdrop-blur-[16px] bg-white/50 border-white/[0.18]" />
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                      <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Generate Button */}
                  <Button onClick={handleGenerate} disabled={loading} className="w-full h-11 gap-2 text-sm font-medium shadow-md shadow-primary/20">
                    {loading ? (
                      <>
                        <FiLoader className="w-4 h-4 animate-spin" />
                        Generating your presentation...
                      </>
                    ) : (
                      <>
                        <HiOutlineSparkles className="w-4 h-4" />
                        Generate Presentation
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Agent Info */}
            <Card className="mt-4 backdrop-blur-[16px] bg-white/60 border border-white/[0.18] shadow-sm">
              <CardContent className="py-3 px-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-amber-400 animate-pulse' : 'bg-green-400'}`} />
                    <span className="text-xs font-medium text-muted-foreground">Presentation Generator Agent</span>
                  </div>
                  <Badge variant="secondary" className="text-[10px] px-2 py-0 h-5">{activeAgentId ? 'Processing' : 'Ready'}</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 leading-snug">Analyzes prospect information and generates comprehensive pre-sales presentation content</p>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Preview */}
          <div className="w-full lg:w-[60%]">
            {!presentation && !loading && (
              <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md min-h-[500px] flex items-center justify-center">
                <CardContent className="text-center py-16 px-8">
                  <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 text-primary mx-auto mb-6">
                    <HiOutlinePresentationChartBar className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight mb-2">No Presentation Yet</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">Fill in the prospect details on the left and click "Generate Presentation" to create a tailored pre-sales deck with AI.</p>
                  <div className="flex items-center justify-center gap-3 mt-6 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <FiFileText className="w-3.5 h-3.5" />
                      <span>6 Slides</span>
                    </div>
                    <span className="text-border">|</span>
                    <div className="flex items-center gap-1.5">
                      <FiUsers className="w-3.5 h-3.5" />
                      <span>Speaker Notes</span>
                    </div>
                    <span className="text-border">|</span>
                    <div className="flex items-center gap-1.5">
                      <FiTarget className="w-3.5 h-3.5" />
                      <span>Key Points</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {loading && !presentation && (
              <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md min-h-[500px] flex items-center justify-center">
                <CardContent className="text-center py-16 px-8">
                  <div className="relative flex items-center justify-center w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 rounded-2xl bg-primary/10 animate-pulse" />
                    <FiLoader className="w-8 h-8 text-primary animate-spin relative z-10" />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight mb-2">Generating Your Presentation</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">Our AI agent is analyzing your prospect details and crafting a customized pre-sales presentation. This typically takes 15-30 seconds.</p>
                  <div className="flex items-center justify-center gap-2 mt-6">
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </CardContent>
              </Card>
            )}

            {presentation && slides.length > 0 && (
              <div className="space-y-4">
                {/* Presentation Header */}
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-md">
                  <CardContent className="py-4 px-6">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <h2 className="text-xl font-semibold tracking-tight">{presentation?.company_name ?? 'Presentation'}</h2>
                        <p className="text-sm text-muted-foreground mt-0.5">{presentation?.industry ?? ''} -- {slides.length} slides</p>
                      </div>
                      <div className="flex items-center gap-2 sm:hidden">
                        <Button variant="outline" size="sm" onClick={handleCopyAll} className="gap-1.5">
                          {copyAllState ? <FiCheck className="w-3.5 h-3.5 text-green-500" /> : <FiCopy className="w-3.5 h-3.5" />}
                          <span className="text-xs">{copyAllState ? 'Copied' : 'Copy'}</span>
                        </Button>
                        <Button variant="outline" size="sm" onClick={handleDownload} className="gap-1.5">
                          <FiDownload className="w-3.5 h-3.5" />
                          <span className="text-xs">PDF</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Slide Tabs */}
                <Tabs value={activeSlideTab} onValueChange={setActiveSlideTab}>
                  <div className="backdrop-blur-[16px] bg-white/60 border border-white/[0.18] rounded-xl p-1 shadow-sm">
                    <TabsList className="w-full bg-transparent h-auto flex flex-wrap gap-1">
                      {slides.map((slide) => (
                        <TabsTrigger key={slide?.slide_number ?? 0} value={String(slide?.slide_number ?? 0)} className="flex-1 min-w-[100px] text-xs py-2 px-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg gap-1.5">
                          {SLIDE_ICONS[slide?.slide_number ?? 0] ?? <FiFileText className="w-3 h-3" />}
                          <span className="hidden sm:inline truncate">{slide?.title ?? `Slide ${slide?.slide_number ?? ''}`}</span>
                          <span className="sm:hidden">{slide?.slide_number ?? ''}</span>
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </div>

                  {slides.map((slide) => (
                    <TabsContent key={slide?.slide_number ?? 0} value={String(slide?.slide_number ?? 0)} className="mt-4">
                      <SlideCard slide={slide} onRegenerate={handleRegenerateSlide} isRegenerating={regeneratingSlide === slide?.slide_number} />
                    </TabsContent>
                  ))}
                </Tabs>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
