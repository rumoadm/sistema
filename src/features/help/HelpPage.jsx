import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/useSession.jsx'
import { countryOf } from '../../data/countries'
import { IconChevron, IconCompass } from '../../components/Icons'
import { buildPlan, isIntakeReady, nextActionStep, withActionChecks } from '../action/plan'
import { buildPetsPlan, isPetFormReady } from '../pets/petPlan'
import { HelpCards } from './HelpCards'
import './help.css'

function stampNow() {
  return new Date()
}

function dateLabel(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return ''
  const [year, month, day] = String(iso).split('-')
  return `${day}/${month}/${year}`
}

export function HelpPage() {
  const user = useSession()
  const [now] = useState(stampNow)
  const country = countryOf(user.plan?.countryCode || user.intake?.countryCode)
  const answers = user.intake?.answers || {}
  const intakeReady = country ? isIntakeReady(user.intake, country.code) : false
  const actionRaw = intakeReady && country ? buildPlan(country, answers, now, { finance: user.finance, name: user.name }) : null
  const action = actionRaw ? withActionChecks(actionRaw, user.plan?.actionChecks || {}) : null
  const nextTask = action ? nextActionStep(action, answers, user.plan?.actionChecks || {}) : null
  const petPlan = buildPetsPlan(answers, user.plan?.petChecks || {}, now)
  const showPetLink =
    answers.pet === 'sim' || (action?.steps || []).some((step) => step.id === 'pet') || petPlan.active

  useEffect(() => {
    document.title = 'Ajuda · Rumo'
  }, [])

  const petSubtitle = useMemo(() => {
    if (!showPetLink) return ''
    const pendingForm = !petPlan.pets.length || petPlan.pets.some((block) => !isPetFormReady(block.pet))
    const name = petPlan.next?.petName || petPlan.pets[0]?.pet?.name || ''
    const nextTitle = pendingForm ? 'preencher a ficha' : petPlan.next?.title || ''
    const parts = []
    if (name) parts.push(name)
    if (nextTitle) parts.push(`próximo: ${nextTitle}`)
    return parts.join(' · ')
  }, [petPlan, showPetLink])

  return (
    <div className="page help">
      <p className="eyebrow">
        {country ? (
          <>
            Meu plano <span aria-hidden="true">/</span> {country.name}
          </>
        ) : (
          'Como te ajudar mais'
        )}
      </p>
      <header className="help-head">
        <span className="help-badge" aria-hidden="true">
          <IconCompass />
        </span>
        <h1>Ajuda</h1>
        <p className="lead">Escolha o que deseja conferir antes de viajar.</p>
      </header>

      <HelpCards country={country} />

      {nextTask ? (
        <p className="help-continue">
          <Link
            className="help-continue-link"
            to={`/acao?etapa=${encodeURIComponent(nextTask.stageId)}&tarefa=${encodeURIComponent(nextTask.step.id)}`}
          >
            Continuar de onde parei
            <span className="help-continue-meta">
              {nextTask.step.title}
              <IconChevron />
            </span>
          </Link>
        </p>
      ) : null}

      <ul className="help-quick" aria-label="Atalhos do plano">
        <li>
          <Link className="help-quick-link" to="/acao?etapa=visto">
            Qual visto faz sentido para mim?
            <IconChevron />
          </Link>
        </li>
        <li>
          <Link className="help-quick-link" to="/acao?etapa=chegada">
            O que fazer quando chegar?
            <IconChevron />
          </Link>
        </li>
        {showPetLink ? (
          <li>
            <Link className="help-quick-link" to="/pet">
              Viajar com meu pet
              {petSubtitle ? <span className="help-quick-meta">{petSubtitle}</span> : null}
              <IconChevron />
            </Link>
          </li>
        ) : null}
      </ul>
    </div>
  )
}