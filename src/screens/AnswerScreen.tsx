import { useState } from 'react'
import type { Team } from '../models/gameTypes'
import AnswerField from '../components/AnswerField'
import PrimaryButton from '../components/PrimaryButton'
import TeamBadge from '../components/TeamBadge'
import { useLanguage } from '../i18n'

export interface AnswerDraft {
  artist: string
  title: string
  year: string
}

export default function AnswerScreen({ team, round, total, draft, onDraftChange, onLock }: {
  team: Team
  round: number
  total: number
  draft?: AnswerDraft
  onDraftChange: (draft: AnswerDraft) => void
  onLock: (artist: string, title: string, year: string) => Promise<void>
}) {
  const { t } = useLanguage()
  const [artist, setArtist] = useState(draft?.artist ?? '')
  const [title, setTitle] = useState(draft?.title ?? '')
  const [year, setYear] = useState(draft?.year ?? '')
  const change = (field: keyof AnswerDraft, value: string) => {
    const updated = { artist, title, year, [field]: value }
    if (field === 'artist') setArtist(value)
    if (field === 'title') setTitle(value)
    if (field === 'year') setYear(value)
    onDraftChange(updated)
  }
  return (
    <div className="stage-content answer-screen"><div className="step-kicker">{t.answer.round(round, total)}</div><h2>{t.answer.title}</h2><p className="stage-description">{t.answer.description}</p><div className="answer-team"><TeamBadge team={team} /></div><div className="answer-form"><AnswerField label={t.answer.artist} value={artist} onChange={(value) => change('artist', value)} placeholder={t.answer.artistPlaceholder} /><AnswerField label={t.answer.songTitle} value={title} onChange={(value) => change('title', value)} placeholder={t.answer.titlePlaceholder} /><AnswerField label={t.answer.releaseYear} value={year} onChange={(value) => change('year', value)} placeholder={t.answer.yearPlaceholder} type="number" /></div><div className="stage-actions"><span className="tolerance-note">{t.answer.noTakeBacks}</span><PrimaryButton onClick={() => void onLock(artist, title, year)}>{t.answer.lock} <span>↗</span></PrimaryButton></div></div>
  )
}
