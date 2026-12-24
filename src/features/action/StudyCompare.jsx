import { useState } from 'react'
import { STUDY_PAY_OPTIONS } from '../../data/portugal/estudo'
import { patchIntakeAnswers } from '../../lib/session'
import { compareStudy, facultyById } from './facultyCompare'
import './studyCompare.css'

export function StudyCompare({ answers }) {
  const rows = compareStudy(answers)
  const chosen = facultyById(answers.studyFaculty)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  async function save(patch, key) {
    setBusy(key)
    setError('')
    const result = await patchIntakeAnswers(patch)
    setBusy('')
    if (!result.ok) setError(result.error)
  }

  return (
    <section className="study-compare" aria-label="Comparar faculdades">
      <p className="eyebrow">Estudo · conferido em 23/12/2026</p>
      <h2>Compare as faculdades</h2>
      <p className="lead">
        Os valores são referência. Antes de pagar, abra o edital. A nota mínima não garante a vaga.
      </p>
      <div className="study-compare-list">
        {rows.map((row) => {
          const on = answers.studyFaculty === row.id
          return (
            <article key={row.id} className={on ? 'study-card on' : 'study-card'}>
              <h3>{row.name}</h3>
              <p className="study-city">{row.city}</p>
              <p>{row.deadline}</p>
              <p>{row.tuition}</p>
              <p>{row.money}</p>
              <p>{row.rule}</p>
              {row.courses.length ? <p>Curso encontrado: {row.courses.join(', ')}.</p> : null}
              <p className={`study-fit ${row.fit.tone}`}>{row.fit.text}</p>
              <div className="study-card-actions">
                <a className="btn ghost" href={row.url} target="_blank" rel="noopener noreferrer">
                  Abrir a página oficial
                </a>
                <button
                  type="button"
                  className="btn"
                  disabled={Boolean(busy)}
                  onClick={() => save({ studyFaculty: row.id }, row.id)}
                >
                  {busy === row.id ? 'Guardando…' : on ? 'Faculdade escolhida' : 'Escolher esta'}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {chosen ? (
        <div className="study-pay">
          <h3>Como você pretende pagar {chosen.name}?</h3>
          <p>A resposta organiza o próximo passo. Nenhuma faculdade some da lista por causa do preço.</p>
          <div className="study-pay-options">
            {STUDY_PAY_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={answers.studyPay === option.id ? 'btn' : 'btn ghost'}
                disabled={Boolean(busy)}
                onClick={() => save({ studyPay: option.id }, option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {error ? <p className="form-error">{error}</p> : null}
    </section>
  )
}
