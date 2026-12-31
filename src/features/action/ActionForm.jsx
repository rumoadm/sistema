import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { choosePath, saveIntake, startActionPlan } from '../../lib/session'
import { track } from '../../lib/track'
import { statesForCity } from './cityState'
import { ENEM_AREAS, STUDY_PATH_ON } from '../../data/portugal/estudo'
import { buildPlan, haveOptions, isMoveDate, PARTY_WHO_OPTIONS, partyCodeOf, partyHas, partyWhoOf, pathIdFor, states, stepReady, stepsFor } from './plan'
import { QuickPlanShortcut } from './QuickPlanShortcut'
import { StartPlanDialog } from './StartPlanDialog'
import './action.css'

function stamp() {
  return new Date().toISOString()
}

const levels = [
  { id: 'medio', label: 'Médio' },
  { id: 'tecnico', label: 'Técnico' },
  { id: 'superior', label: 'Superior completo' },
  { id: 'pos', label: 'Pós, mestrado ou doutorado' },
]

function isDraft(intake) {
  return Boolean(intake) && intake.status === 'draft'
}

function isComplete(intake) {
  return Boolean(intake) && intake.status !== 'draft'
}

export function ActionForm({ user, country, onShowPaths }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const saved = user.intake?.countryCode === country.code ? user.intake : null
  const openForm =
    searchParams.get('editar') === '1' ||
    Boolean(location.state?.startPlan) ||
    Boolean(location.state?.editPlan) ||
    isDraft(saved)
  const [answers, setAnswers] = useState(() => {
    const initial = saved?.answers || {}
    if (country.code === 'PT' && STUDY_PATH_ON && !initial.goal && (initial.sustain || initial.passport || initial.city)) {
      return { ...initial, goal: 'morar' }
    }
    return initial
  })
  const [index, setIndex] = useState(() => {
    if (!isDraft(saved)) return 0
    const step = Number(saved.stepIndex)
    return Number.isFinite(step) && step >= 0 ? step : 0
  })
  const [started, setStarted] = useState(() => openForm)
  const [finished, setFinished] = useState(() => isComplete(saved) && !openForm)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [now] = useState(() => new Date())
  const steps = stepsFor(country, answers)
  const safeIndex = Math.min(index, Math.max(steps.length - 1, 0))
  const step = steps[safeIndex]
  const plan = finished ? buildPlan(country, answers, now) : null
  const draftRef = useRef({ answers, index: safeIndex, countryCode: country.code })

  useEffect(() => {
    draftRef.current = { answers, index: safeIndex, countryCode: country.code }
  }, [answers, safeIndex, country.code])

  useEffect(() => {
    track('country_choose', { country: country.code })
  }, [country.code])

  useEffect(() => {
    if (!location.state?.startPlan && !location.state?.editPlan) return
    setStarted(true)
    setFinished(false)
    const next = searchParams.get('editar') === '1' ? `${location.pathname}?editar=1` : location.pathname
    navigate(next, { replace: true, state: {} })
  }, [location.pathname, location.state, navigate, searchParams])

  useEffect(() => {
    if (searchParams.get('editar') !== '1') return
    setStarted(true)
    setFinished(false)
  }, [searchParams])

  useEffect(() => {
    const campo = searchParams.get('campo')
    if (!campo || !started || finished) return
    const aliases = { nome: 'name' }
    const target = aliases[campo] || campo
    const idx = steps.findIndex((row) => row.id === target || row.field === target)
    if (idx >= 0) setIndex(idx)
  }, [searchParams, steps, started, finished])

  const editingDone = searchParams.get('editar') === '1' && isComplete(saved)

  useEffect(() => {
    if (!started || finished) return
    const timer = window.setTimeout(() => {
      const draft = draftRef.current
      saveIntake(
        {
          countryCode: draft.countryCode,
          answers: draft.answers,
          stepIndex: draft.index,
          status: 'draft',
          updatedAt: stamp(),
        },
        { force: editingDone },
      )
    }, 600)
    return () => window.clearTimeout(timer)
  }, [answers, safeIndex, started, finished, editingDone])

  useEffect(() => {
    if (!started || finished) return

    function flush() {
      const draft = draftRef.current
      saveIntake(
        {
          countryCode: draft.countryCode,
          answers: draft.answers,
          stepIndex: draft.index,
          status: 'draft',
          updatedAt: stamp(),
        },
        { force: editingDone },
      )
    }

    function onHide() {
      if (document.visibilityState === 'hidden') flush()
    }

    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [started, finished, editingDone])

  function patch(partial) {
    setAnswers((current) => {
      const next = { ...current, ...partial }
      if (partial.goal && partial.goal !== current.goal) {
        if (partial.goal !== 'estudo') {
          delete next.studyLevel
          delete next.studyAccepted
          delete next.studyDeadlinesKnown
          delete next.studyDeadlines
          delete next.schoolDone
          delete next.schoolWhen
          delete next.citizenship
          delete next.studyFrame
          delete next.studyAreaKnown
          delete next.studyArea
          delete next.enem
          delete next.enemYear
          delete next.enemL
          delete next.enemH
          delete next.enemN
          delete next.enemM
          delete next.enemR
          if (next.sustain === 'estudo' && current.goal === 'estudo') delete next.sustain
        }
        if (partial.goal === 'estudo') {
          delete next.sustain
          delete next.reserve
          delete next.income
          delete next.saveMonth
        }
      }
      if (partial.studyAccepted === 'nao') {
        delete next.studyDeadlinesKnown
        delete next.studyDeadlines
      }
      if (partial.studyAccepted === 'sim') {
        delete next.schoolDone
        delete next.schoolWhen
        delete next.enem
        delete next.enemYear
      }
      if (partial.studyAreaKnown === 'nao') delete next.studyArea
      if (partial.enem && partial.enem !== 'sim') {
        delete next.enemYear
        delete next.enemL
        delete next.enemH
        delete next.enemN
        delete next.enemM
        delete next.enemR
      }
      if (partial.civil === 'solteiro' || partial.civil === 'uniao') {
        delete next.nameChange
        delete next.nameDoc
      }
      if (partial.nameChange === 'nao' || partial.nameChange === 'sim') delete next.nameDoc
      if (partial.passport && partial.passport !== 'valido' && Array.isArray(next.have)) {
        next.have = next.have.filter((item) => item !== 'passaporte')
      }
      if (partial.sustain && partial.sustain !== 'emprego' && partial.sustain !== 'indeciso') {
        delete next.job
        delete next.jobKnown
      }
      if (partial.sustain === 'indeciso') delete next.jobKnown
      if (partial.sustain === 'emprego') delete next.job
      if (partial.jobKnown === 'nao' || partial.jobKnown === 'sim') delete next.job
      if (partial.sustain && partial.sustain !== 'empreender') {
        delete next.ventureKnown
        delete next.venture
        delete next.ventureExplore
      }
      if (partial.ventureKnown === 'sim') delete next.ventureExplore
      if (partial.ventureKnown === 'nao') delete next.venture
      if (partial.ticket === 'nao') {
        delete next.moveDate
        delete next.when
      }
      if (partial.ticket === 'sim') {
        delete next.when
      }
      if (partial.when && partial.when !== 'data') delete next.moveDate
      if (partial.moveDate && next.ticket === 'sim') next.when = 'data'
      if (partial.income === 'pular') delete next.saveMonth
      if (partial.pet === 'nao') {
        delete next.petTake
        if (Array.isArray(next.pets)) {
          next.pets = next.pets.map((pet) => ({ ...pet, archived: true }))
        }
      }
      if (partial.petTake === 'nao' && Array.isArray(next.pets)) {
        next.pets = next.pets.map((pet) => ({ ...pet, archived: true }))
      }
      if (partial.petTake === 'sim' && Array.isArray(next.pets)) {
        next.pets = next.pets.map((pet) => ({ ...pet, archived: false }))
      }
      if (Array.isArray(partial.partyWho)) {
        if (!partial.partyWho.includes('conjuge')) {
          delete next.partnerPassport
          delete next.partnerName
        }
        if (!partial.partyWho.includes('filhos')) {
          delete next.kids
          delete next.kidsPassport
          delete next.kidsName
        }
      }
      return next
    })
    setError('')
  }

  function toggleHave(id) {
    setAnswers((current) => {
      const list = Array.isArray(current.have) ? current.have : []
      if (id === 'nada') return { ...current, have: list.includes('nada') ? [] : ['nada'] }
      const without = list.filter((item) => item !== 'nada' && item !== id)
      return { ...current, have: list.includes(id) ? without : [...without, id] }
    })
  }

  function togglePick(field, id) {
    setAnswers((current) => {
      const list = Array.isArray(current[field]) ? current[field] : []
      if (field === 'studyFrame' && id === 'nenhum') {
        return { ...current, studyFrame: list.includes('nenhum') ? [] : ['nenhum'] }
      }
      const withoutNone = field === 'studyFrame' ? list.filter((item) => item !== 'nenhum') : list
      const nextList = withoutNone.includes(id) ? withoutNone.filter((item) => item !== id) : [...withoutNone, id]
      return { ...current, [field]: nextList }
    })
    setError('')
  }

  async function finish() {
    setBusy(true)
    setError('')
    setFinished(true)
    const finishedAnswers = answers.goal === 'estudo' ? { ...answers, sustain: 'estudo' } : answers
    const intake = {
      countryCode: country.code,
      answers: finishedAnswers,
      stepIndex: safeIndex,
      status: 'done',
      updatedAt: stamp(),
    }
    const saved = await saveIntake(intake)
    if (!saved.ok) {
      setBusy(false)
      setFinished(false)
      setError(saved.error)
      return
    }
    const startedPlan = await startActionPlan(country.code, finishedAnswers)
    setBusy(false)
    if (!startedPlan.ok) {
      setError(startedPlan.error)
      return
    }
    navigate('/plano')
  }

  function next() {
    if (!stepReady(step, answers, now)) return
    if (step.kind === 'party') {
      const partyWho = partyWhoOf(answers)
      patch({ partyWho, party: partyCodeOf(partyWho) })
    }
    if (safeIndex >= steps.length - 1) {
      finish()
      return
    }
    setIndex(safeIndex + 1)
  }

  if (finished && plan) {
    if (!error) return <Navigate to="/plano" replace />
    return (
      <PlanResult
        user={user}
        country={country}
        plan={plan}
        answers={answers}
        error={error}
        busy={busy}
        onRedo={() => {
          setAnswers({})
          setFinished(false)
          setStarted(true)
          setIndex(0)
          setError('')
          navigate(`/paises/${country.code}?editar=1`, { replace: true })
        }}
        onShowPaths={onShowPaths}
      />
    )
  }

  if (!started) {
    return (
      <div className="page countries action-form">
        <p className="eyebrow">Plano de ação · {country.name}</p>
        <h1>Vamos montar o seu plano</h1>
        <p className="lead">Algumas perguntas para ordenar o que fazer até {country.name}.</p>
        <QuickPlanShortcut user={user} countryCode={country.code} />
        <StartPlanDialog
          country={country}
          onStart={() => setStarted(true)}
          onClose={() => navigate(`/paises/${country.code}/sobre`)}
        />
      </div>
    )
  }

  if (!step) {
    return (
      <div className="page countries action-form">
        <h1>Não foi possível abrir as perguntas</h1>
        <p className="lead">Tente de novo ou volte ao destino.</p>
        <Link className="btn" to={`/paises/${country.code}/sobre`}>
          Voltar
        </Link>
      </div>
    )
  }

  const ready = stepReady(step, answers, now)

  return (
    <div className="page countries action-form">
      <p className="eyebrow">
        Plano de ação · {country.name}
      </p>
      {isComplete(saved) ? (
        <p className="af-edit-note">
          Você está ajustando as respostas. Ao terminar, o plano de ação atualiza.
        </p>
      ) : null}
      <div className="af-progress" aria-hidden="true">
        <span style={{ width: `${((safeIndex + 1) / steps.length) * 100}%` }} />
      </div>
      <p className="af-count">
        Pergunta {safeIndex + 1} de {steps.length}
      </p>
      <h1>{step.title}</h1>
      <p className="lead">{step.hint}</p>
      <QuickPlanShortcut user={user} countryCode={country.code} />

      {step.kind === 'choice' ? (
        <Choice
          name={step.field}
          value={answers[step.field] || ''}
          options={step.options}
          onChange={(value) => patch({ [step.field]: value })}
        />
      ) : null}

      {step.kind === 'pet-intro' ? (
        <div className="af-fields">
          <p className="lead">
            {answers.petTake === 'ainda'
              ? 'No plano de ação, a seção “Viagem com meu pet” aparece como simulação, sem atrasar o restante do plano.'
              : 'No plano de ação, toque em “Montar o plano do meu pet” para criar a ficha e ver as tarefas em paralelo ao passaporte.'}
          </p>
          <Link className="btn" to="/acao#pet">
            Montar o plano do meu pet
          </Link>
        </div>
      ) : null}

      {step.kind === 'when' ? (
        <div className="af-fields">
          <Choice
            name="when"
            value={answers.when || ''}
            options={step.options}
            onChange={(value) => patch({ when: value })}
          />
          {answers.when === 'data' ? (
            <MoveDateField value={answers.moveDate || ''} now={now} onChange={(moveDate) => patch({ moveDate })} />
          ) : null}
        </div>
      ) : null}

      {step.kind === 'ticketDate' ? (
        <MoveDateField
          label="Data da ida"
          value={answers.moveDate || ''}
          now={now}
          onChange={(moveDate) => patch({ moveDate, when: 'data' })}
        />
      ) : null}

      {step.kind === 'place' ? (
        <PlaceFields
          city={answers.city || ''}
          state={answers.state || ''}
          onCity={(city) => patch({ city })}
          onState={(state) => patch({ state })}
        />
      ) : null}

      {step.kind === 'text' ? (
        <label className="field">
          <span>{step.label || 'Resposta'}</span>
          <input value={answers[step.field] || ''} onChange={(event) => patch({ [step.field]: event.target.value })} />
        </label>
      ) : null}

      {step.kind === 'identity' ? (
        <div className="af-fields">
          <BirthField value={answers.birth || ''} now={now} onChange={(birth) => patch({ birth })} />
          <Choice
            name="sex"
            value={answers.sex || ''}
            options={[
              { id: 'feminino', label: 'Feminino' },
              { id: 'masculino', label: 'Masculino' },
            ]}
            onChange={(value) => patch({ sex: value })}
          />
        </div>
      ) : null}

      {step.kind === 'education' ? (
        <div className="af-fields">
          <Choice name="education" value={answers.education || ''} options={levels} onChange={(value) => patch({ education: value })} />
          <label className="field">
            <span>Área de atuação</span>
            <input value={answers.area || ''} onChange={(event) => patch({ area: event.target.value })} />
          </label>
          <label className="field">
            <span>Anos de experiência</span>
            <input
              inputMode="numeric"
              value={answers.years || ''}
              onChange={(event) => patch({ years: event.target.value.replace(/\D/g, '').slice(0, 2) })}
            />
          </label>
        </div>
      ) : null}

      {step.kind === 'have' ? (
        <Choice
          name="have"
          multiple
          value={answers.have || []}
          options={haveOptions(country, answers)}
          onChange={toggleHave}
        />
      ) : null}

      {step.kind === 'hold' ? (
        <div className="af-fields">
          <button
            type="button"
            className="btn"
            onClick={() => {
              patch({ goal: '' })
              setIndex(0)
            }}
          >
            Escolher outra opção
          </button>
        </div>
      ) : null}

      {step.kind === 'enem' ? (
        <EnemFields answers={answers} onChange={(partial) => patch(partial)} />
      ) : null}

      {step.kind === 'picks' ? (
        <Choice
          name={step.field}
          multiple
          value={answers[step.field] || []}
          options={step.options}
          onChange={(id) => togglePick(step.field, id)}
        />
      ) : null}

      {step.kind === 'party' ? (
        <div className="af-fields">
          <Choice
            name="party"
            multiple
            value={partyWhoOf(answers)}
            options={PARTY_WHO_OPTIONS}
            onChange={(id) => {
              const current = partyWhoOf(answers)
              const partyWho = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
              patch({ partyWho, party: partyCodeOf(partyWho) })
            }}
          />
          {partyHas(answers, 'filhos') ? (
            <label className="field">
              <span>Quantos filhos vão?</span>
              <input
                inputMode="numeric"
                value={answers.kids || ''}
                onChange={(event) => patch({ kids: event.target.value.replace(/\D/g, '').slice(0, 1) })}
              />
            </label>
          ) : null}
        </div>
      ) : null}

      {error ? <p className="form-error">{error}</p> : null}

      <div className="af-nav">
        <button
          type="button"
          className="btn ghost"
          disabled={busy}
          onClick={() => (safeIndex === 0 ? setStarted(false) : setIndex(safeIndex - 1))}
        >
          Voltar
        </button>
        {step.kind === 'hold' ? null : (
          <button type="button" className="btn" disabled={!ready || busy} onClick={next}>
            {busy
              ? 'Salvando…'
              : step.kind === 'party' && partyWhoOf(answers).length === 0
                ? 'Somente eu'
                : safeIndex >= steps.length - 1
                  ? 'Ver meu plano'
                  : 'Continuar'}
          </button>
        )}
      </div>
    </div>
  )
}

function EnemFields({ answers, onChange }) {
  return (
    <div className="af-fields">
      <label className="field">
        <span>Ano do ENEM</span>
        <input
          inputMode="numeric"
          value={answers.enemYear || ''}
          onChange={(event) => onChange({ enemYear: event.target.value.replace(/\D/g, '').slice(0, 4) })}
        />
      </label>
      <div className="af-enem">
        {ENEM_AREAS.map((area) => (
          <label className="field" key={area.id}>
            <span>{area.label}</span>
            <input
              inputMode="decimal"
              value={answers[area.id] || ''}
              onChange={(event) => onChange({ [area.id]: event.target.value.replace(/[^\d.,]/g, '').slice(0, 6) })}
            />
          </label>
        ))}
      </div>
    </div>
  )
}

function maskDate(raw) {
  const digits = String(raw).replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

function isoToBr(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return ''
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

function parseBirth(text, now) {
  if (text.length < 10) return { iso: '', hint: '' }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return { iso: '', hint: '' }
  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  const date = new Date(year, month - 1, day)
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  if (!real) return { iso: '', hint: 'Essa data não existe.' }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (date > today) return { iso: '', hint: 'A data precisa ser até hoje.' }
  let age = today.getFullYear() - year
  const monthGap = today.getMonth() - (month - 1)
  if (monthGap < 0 || (monthGap === 0 && today.getDate() < day)) age -= 1
  if (age >= 120) return { iso: '', hint: 'Confira o ano.' }
  return { iso: `${match[3]}-${match[2]}-${match[1]}`, hint: '' }
}

function BirthField({ value, now, onChange }) {
  const [text, setText] = useState(() => isoToBr(value))
  const [hint, setHint] = useState('')
  const sent = useRef(value || '')

  useEffect(() => {
    if ((value || '') === sent.current) return
    sent.current = value || ''
    setText(isoToBr(value))
    setHint('')
  }, [value])

  function commit(next) {
    setText(next)
    const parsed = parseBirth(next, now)
    setHint(parsed.hint)
    if (parsed.iso === sent.current) return
    sent.current = parsed.iso
    onChange(parsed.iso)
  }

  return (
    <label className="field">
      <span>Data de nascimento</span>
      <input
        className="af-birth"
        inputMode="numeric"
        autoComplete="bday"
        placeholder="dd/mm/aaaa"
        value={text}
        onChange={(event) => commit(maskDate(event.target.value))}
      />
      {hint ? <p className="form-error">{hint}</p> : null}
    </label>
  )
}

function parseMove(text, now) {
  if (text.length < 10) return { iso: '', hint: '' }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return { iso: '', hint: '' }
  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])
  const date = new Date(year, month - 1, day)
  const real = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  if (!real) return { iso: '', hint: 'Essa data não existe.' }
  const iso = `${match[3]}-${match[2]}-${match[1]}`
  if (!isMoveDate(iso, now)) return { iso: '', hint: 'Escolha uma data de hoje até 10 anos.' }
  return { iso, hint: '' }
}

function MoveDateField({ value, now, onChange, label = 'Data da mudança' }) {
  const [text, setText] = useState(() => isoToBr(value))
  const [hint, setHint] = useState('')
  const sent = useRef(value || '')

  useEffect(() => {
    if ((value || '') === sent.current) return
    sent.current = value || ''
    setText(isoToBr(value))
    setHint('')
  }, [value])

  function commit(next) {
    setText(next)
    const parsed = parseMove(next, now)
    setHint(parsed.hint)
    if (parsed.iso === sent.current) return
    sent.current = parsed.iso
    onChange(parsed.iso)
  }

  return (
    <label className="field">
      <span>{label}</span>
      <input
        className="af-birth"
        inputMode="numeric"
        placeholder="dd/mm/aaaa"
        value={text}
        onChange={(event) => commit(maskDate(event.target.value))}
      />
      {hint ? <p className="form-error">{hint}</p> : null}
    </label>
  )
}

function PlaceFields({ city, state, onCity, onState }) {
  const [hint, setHint] = useState('')
  const stateRef = useRef(state)
  const onStateRef = useRef(onState)

  useEffect(() => {
    stateRef.current = state
    onStateRef.current = onState
  })

  useEffect(() => {
    const query = city.trim()
    if (query.length < 3) return
    let live = true
    const timer = setTimeout(() => {
      statesForCity(query)
        .then((codes) => {
          if (!live) return
          if (codes.length === 1) {
            if (stateRef.current !== codes[0]) onStateRef.current(codes[0])
            setHint('')
            return
          }
          if (codes.length > 1) {
            if (!codes.includes(stateRef.current)) onStateRef.current('')
            setHint('Há mais de uma cidade com esse nome. Escolha o estado.')
            return
          }
          setHint('')
        })
        .catch(() => {
          if (live) setHint('')
        })
    }, 400)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [city])

  return (
    <div className="af-fields">
      <label className="field">
        <span>Cidade</span>
        <input
          value={city}
          onChange={(event) => {
            const value = event.target.value
            if (value.trim().length < 3) setHint('')
            onCity(value)
          }}
        />
      </label>
      <label className="field">
        <span>Estado</span>
        <select value={state} onChange={(event) => onState(event.target.value)}>
          <option value="">Escolha</option>
          {states.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {hint ? <p className="af-hint">{hint}</p> : null}
    </div>
  )
}

function Choice({ name, value, options, onChange, multiple = false }) {
  return (
    <div className={multiple ? 'af-options af-options-multi' : 'af-options'} role="group" aria-label={name}>
      {options.map((option) => {
        const on = multiple ? value.includes(option.id) : value === option.id
        return (
          <button
            key={option.id}
            type="button"
            className={on ? 'af-option on' : 'af-option'}
            aria-pressed={on}
            onClick={() => onChange(option.id)}
          >
            {multiple ? (
              <span className={on ? 'af-check on' : 'af-check'} aria-hidden="true">
                {on ? (
                  <svg viewBox="0 0 12 12" width="12" height="12">
                    <path
                      d="M2.5 6.2 5 8.7 9.5 3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </span>
            ) : null}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function PlanResult({ user, country, plan, answers, error, busy, onRedo, onShowPaths }) {
  const navigate = useNavigate()
  const pathId = pathIdFor(answers)
  const path = pathId ? country.paths.find((item) => item.id === pathId) : null
  const same = user.plan?.countryCode === country.code && user.plan?.pathId === pathId
  const [pending, setPending] = useState(false)
  const [saveError, setSaveError] = useState('')

  async function openPath() {
    setSaveError('')
    const result = await choosePath(country.code, pathId)
    if (!result.ok) {
      setSaveError(result.error)
      return
    }
    navigate('/plano')
  }

  return (
    <div className="page countries action-form">
      <p className="eyebrow">Plano de ação · {country.name}</p>
      <h1>Seu plano para {country.name}</h1>
      <p className="lead">A ordem sai das suas respostas. O que você já tem nasce concluído.</p>
      {plan.alert ? <p className="af-alert">{plan.alert}</p> : null}
      <ol className="af-plan">
        {plan.steps.map((item) => (
          <li key={item.id} className={item.done ? 'is-done' : undefined}>
            <h2>{item.title}</h2>
            <p>{item.detail}</p>
          </li>
        ))}
      </ol>
      {plan.notes.map((note) => (
        <p key={note} className="af-note">
          {note}
        </p>
      ))}
      <p className="notice">O Rumo organiza o plano. Não promete visto nem cidadania e não substitui um advogado.</p>
      {error ? <p className="form-error">{error}</p> : null}
      {saveError ? <p className="form-error">{saveError}</p> : null}
      <div className="af-nav">
        <button type="button" className="btn ghost" onClick={onRedo}>
          Refazer perguntas
        </button>
        {path && same ? (
          <Link className="btn" to="/plano">
            Abrir o plano
          </Link>
        ) : null}
        {path && !same && !pending ? (
          <button type="button" className="btn" onClick={() => (user.plan ? setPending(true) : openPath())}>
            Abrir o plano de {path.name.toLowerCase()}
          </button>
        ) : null}
      </div>
      {pending ? (
        <section className="replace" aria-label="Trocar o plano">
          <h2>Trocar o caminho apaga o progresso</h2>
          <p>O plano de ação, o checklist pessoal e os documentos atuais zeram. O novo começa em {country.name}, {path.name.toLowerCase()}.</p>
          <div className="replace-actions">
            <button type="button" className="btn" disabled={busy} onClick={openPath}>
              Trocar e começar
            </button>
            <button type="button" className="btn ghost" onClick={() => setPending(false)}>
              Manter o plano atual
            </button>
          </div>
        </section>
      ) : null}
      {onShowPaths ? (
        <p className="af-note">
          <button type="button" className="af-link" onClick={onShowPaths}>
            Ver os caminhos de {country.name}
          </button>
        </p>
      ) : null}
    </div>
  )
}
