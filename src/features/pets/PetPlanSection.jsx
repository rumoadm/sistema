import { useMemo, useState } from 'react'
import { patchIntakeAnswers, togglePetCheck } from '../../lib/session'
import {
  buildPetsPlan,
  isPetFormComplete,
  isPetFormReady,
  isPetPlanActive,
  isPetSimulation,
  petDisplayName,
  PONTOS_ENTRADA_PET,
  QUICK_PET_FORM_ON,
  quickPetForm,
} from './petPlan'
import { IconAdvance, IconAlert, IconChevron, IconClock, IconFlag, IconPet, IconPlane, IconPlus } from '../../components/Icons'
import { PetHelpDialog } from './PetHelpDialog'
import { HelpReveal } from '../dashboard/HelpReveal'
import '../dashboard/dashboard.css'
import './pets.css'

function Field({ label, children }) {
  return (
    <label className="pet-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

const PET_GROUPS = [
  { id: 'saude', title: 'Saúde', icon: IconPlus, ids: ['carteira', 'chip', 'vacina', 'exame', 'prazo'] },
  { id: 'viagem', title: 'Viagem', icon: IconPlane, ids: ['aviao', 'cvi', 'aviso'] },
  { id: 'chegada', title: 'Chegada', icon: IconFlag, ids: ['chegada', 'siac'] },
]

function speciesLabel(pet) {
  if (pet.species === 'cao') return 'Cachorro'
  if (pet.species === 'gato') return 'Gato'
  if (pet.species === 'outro') return String(pet.speciesOther || '').trim() || 'Outro animal'
  return 'Pet'
}

function PetIdCard({ pet, busy, onEdit }) {
  return (
    <article className="pet-id" aria-label={`Carteira de ${petDisplayName(pet)}`}>
      <div className="pet-id-mark" aria-hidden="true">
        <IconPet />
      </div>
      <div className="pet-id-copy">
        <p className="pet-id-kicker">Carteira do pet</p>
        <h2>{petDisplayName(pet)}</h2>
        <dl>
          <div>
            <dt>Espécie</dt>
            <dd>{speciesLabel(pet)}</dd>
          </div>
          <div>
            <dt>Idade</dt>
            <dd>{pet.birthOrAge}</dd>
          </div>
          <div>
            <dt>Peso</dt>
            <dd>{pet.weightKg} kg</dd>
          </div>
        </dl>
      </div>
      <button type="button" className="btn ghost" disabled={busy} onClick={onEdit}>
        Editar
      </button>
    </article>
  )
}

function Choice({ value, disabled, onChange, unknownLabel = 'Não sei' }) {
  return (
    <select value={value || ''} disabled={disabled} onChange={onChange}>
      <option value="">Escolha</option>
      <option value="sim">Sim</option>
      <option value="nao">Não</option>
      <option value="nao-sei">{unknownLabel}</option>
    </select>
  )
}

export function PetPlanSection({ answers, checks = {}, petId = '' }) {
  const [help, setHelp] = useState(null)
  const [busy, setBusy] = useState(false)
  const [openGroup, setOpenGroup] = useState(null)
  const plan = useMemo(() => buildPetsPlan(answers, checks), [answers, checks])

  async function savePets(nextPets) {
    setBusy(true)
    const result = await patchIntakeAnswers({ pets: nextPets })
    setBusy(false)
    return result
  }

  async function updatePet(id, patch) {
    const all = Array.isArray(answers.pets) ? answers.pets : []
    const next = all.map((pet) => {
      if (pet.id !== id) return pet
      const merged = { ...pet, ...patch }
      if (!isPetFormComplete(merged)) merged.formReady = false
      return merged
    })
    return savePets(next)
  }

  if (!isPetPlanActive(answers)) return null

  const simulation = isPetSimulation(answers)
  const blocks = plan.pets.filter((block) => !petId || block.pet.id === petId)

  if (!blocks.length) return null

  const anyReady = blocks.some((block) => isPetFormReady(block.pet))

  return (
    <>
      {blocks
        .filter((block) => isPetFormReady(block.pet))
        .map((block) => (
          <PetIdCard
            key={`id-${block.pet.id}`}
            pet={block.pet}
            busy={busy}
            onEdit={() => updatePet(block.pet.id, { formReady: false })}
          />
        ))}

    <section className="pet-plan" aria-label="Viagem com meu pet">
      {!anyReady || simulation ? (
        <div className="pet-plan-head">
          {anyReady ? null : <h2>Ficha do pet</h2>}
          {simulation ? <p className="pet-sim-note">Simulação. As tarefas não são obrigatórias.</p> : null}
        </div>
      ) : null}

      {blocks.map((block) => {
        const pet = block.pet
        const ready = isPetFormReady(pet)
        const complete = isPetFormComplete(pet)
        return (
          <article key={pet.id} className={ready ? 'pet-card is-plan' : 'pet-card'}>
            {!ready ? (
              <>
            <header className="pet-card-head">
              <h3>Ficha de {petDisplayName(pet)}</h3>
            </header>

            <div className="pet-fields">
              <Field label="Nome (opcional)">
                <input
                  value={pet.name || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { name: event.target.value })}
                  placeholder="Ex.: Luna"
                />
              </Field>
              <Field label="É cachorro, gato ou outro animal?">
                <select
                  value={pet.species || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { species: event.target.value })}
                >
                  <option value="">Escolha</option>
                  <option value="cao">Cachorro</option>
                  <option value="gato">Gato</option>
                  <option value="outro">Outro animal</option>
                </select>
              </Field>
              {pet.species === 'outro' ? (
                <Field label="Qual é a espécie?">
                  <input
                    value={pet.speciesOther || ''}
                    disabled={busy}
                    onChange={(event) => updatePet(pet.id, { speciesOther: event.target.value })}
                    placeholder="Ex.: ave, coelho, furão…"
                  />
                </Field>
              ) : null}
              <Field label="Idade ou data de nascimento">
                <input
                  value={pet.birthOrAge || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { birthOrAge: event.target.value })}
                  placeholder="Ex.: 3 anos ou 12/05/2022"
                />
              </Field>
              <Field label="Raça ou cruzamento (se souber)">
                <input
                  value={pet.breed || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { breed: event.target.value })}
                  placeholder="Pode deixar em branco"
                />
              </Field>
              <Field label="Tem focinho curto e achatado?">
                <Choice
                  value={pet.shortSnout}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { shortSnout: event.target.value })}
                />
              </Field>
              <Field label="É cão de assistência?">
                <Choice
                  value={pet.assistance}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { assistance: event.target.value })}
                />
              </Field>
              <Field label="Peso do pet (kg)">
                <input
                  inputMode="decimal"
                  value={pet.weightKg || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { weightKg: event.target.value })}
                  placeholder="Ex.: 12"
                />
              </Field>
              <Field label="Peso da caixa vazia (kg)">
                <input
                  inputMode="decimal"
                  value={pet.crateWeightKg || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { crateWeightKg: event.target.value })}
                  placeholder="Ex.: 4"
                />
              </Field>
              <Field label="Já tem microchip?">
                <Choice
                  value={pet.chip}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { chip: event.target.value })}
                />
              </Field>
              <Field label="Já tomou a vacina contra a raiva?">
                <Choice
                  value={pet.rabies}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { rabies: event.target.value })}
                />
              </Field>
              {pet.rabies === 'sim' ? (
                <>
                  <Field label="Data da vacina (AAAA-MM-DD)">
                    <input
                      type="date"
                      value={pet.rabiesDate || ''}
                      disabled={busy}
                      onChange={(event) => updatePet(pet.id, { rabiesDate: event.target.value })}
                    />
                  </Field>
                  <Field label="Foi a primeira dose ou reforço?">
                    <select
                      value={pet.rabiesDose || ''}
                      disabled={busy}
                      onChange={(event) => updatePet(pet.id, { rabiesDose: event.target.value })}
                    >
                      <option value="">Escolha</option>
                      <option value="primeira">Primeira dose</option>
                      <option value="reforco">Reforço no prazo</option>
                      <option value="nao-sei">Não sei</option>
                    </select>
                  </Field>
                </>
              ) : null}
              <Field label="Já fez o exame de sangue (sorologia)?">
                <Choice
                  value={pet.titer}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { titer: event.target.value })}
                />
              </Field>
              {pet.titer === 'sim' ? (
                <Field label="Data da coleta do sangue">
                  <input
                    type="date"
                    value={pet.titerCollectDate || ''}
                    disabled={busy}
                    onChange={(event) => updatePet(pet.id, { titerCollectDate: event.target.value })}
                  />
                </Field>
              ) : null}
              <Field label="Aeroporto de chegada na UE">
                <select
                  value={pet.flightArrivalAirport || 'lisboa'}
                  disabled={busy}
                  onChange={(event) =>
                    updatePet(pet.id, { flightArrivalAirport: event.target.value })
                  }
                >
                  {PONTOS_ENTRADA_PET.map((ponto) => (
                    <option key={ponto.id} value={ponto.id}>
                      {ponto.aeroporto}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Companhia confirmou a vaga do pet por escrito?">
                <select
                  value={pet.flightSeatConfirmed || ''}
                  disabled={busy}
                  onChange={(event) =>
                    updatePet(pet.id, { flightSeatConfirmed: event.target.value })
                  }
                >
                  <option value="">Escolha</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                  <option value="ainda">Ainda não</option>
                </select>
              </Field>
            </div>

              <div className="pet-continue">
                <p className="pet-form-lock">Preencha a ficha para ver o que fazer.</p>
                <div className="pet-continue-actions">
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || !complete}
                    onClick={() => updatePet(pet.id, { formReady: true })}
                  >
                    Continuar
                  </button>
                  {QUICK_PET_FORM_ON ? (
                    <button
                      type="button"
                      className="btn ghost"
                      disabled={busy}
                      onClick={() => updatePet(pet.id, quickPetForm(pet))}
                    >
                      Preencher rápido
                    </button>
                  ) : null}
                </div>
              </div>
              </>
            ) : (
              <>
                {block.timeline?.insufficient ? (
                  <p className="pet-alert" role="status">
                    Mesmo começando hoje, o prazo do exame de {petDisplayName(pet)} pode ir além da data
                    escolhida. Veja outras datas antes de comprar ou remarcar.
                  </p>
                ) : null}

                <div className="pet-do">
                  <div className="pet-do-head">
                    <h3>O que fazer</h3>
                    <strong>
                      {block.tasks.filter((task) => task.done).length} de {block.tasks.length}
                    </strong>
                  </div>

                  <div className="pet-groups">
                    {PET_GROUPS.map((group) => {
                      const items = block.tasks.filter((task) => group.ids.includes(task.id))
                      if (!items.length) return null
                      const done = items.filter((task) => task.done).length
                      const next = items.find((task) => task.agora) || items.find((task) => !task.done)
                      const agoraCount = items.filter((task) => task.agora).length
                      const defaultGroup = PET_GROUPS.find((item) => item.ids.includes(block.next?.id))?.id || ''
                      const expanded = (openGroup === null ? defaultGroup : openGroup) === group.id
                      const Icon = group.icon
                      return (
                        <section key={group.id} className={expanded ? 'pet-group is-open' : 'pet-group'}>
                          <button
                            type="button"
                            className={done === items.length ? 'acao-area is-done' : 'acao-area'}
                            aria-expanded={expanded}
                            onClick={() => setOpenGroup(expanded ? '' : group.id)}
                          >
                            <span className="acao-area-icon" aria-hidden="true">
                              <Icon />
                            </span>
                            <span className="acao-area-copy">
                              <span>{group.title}</span>
                              <small>{next ? (next.esperar ? `Espere ${next.waitUntil}` : next.title) : 'Em dia'}</small>
                            </span>
                            <span className="acao-area-meta">
                              <em className={agoraCount ? 'acao-agora-count' : 'acao-agora-count is-empty'}>
                                {agoraCount ? (
                                  <>
                                    <IconAlert />
                                    {agoraCount}
                                  </>
                                ) : null}
                              </em>
                              <strong>
                                {done}/{items.length}
                              </strong>
                            </span>
                            <IconChevron />
                          </button>
                          {expanded ? (
                            <ol className="pet-tasks">
                              {items.map((task) => (
                                <li key={task.checkId}>
                                  <div
                                    className={[
                                      'pet-task',
                                      task.done ? 'is-done' : '',
                                      task.agora ? 'is-next' : '',
                                      task.esperar ? 'is-wait' : '',
                                    ]
                                      .filter(Boolean)
                                      .join(' ')}
                                  >
                                    <button
                                      type="button"
                                      className="pet-task-mark"
                                      aria-pressed={task.done}
                                      aria-label={
                                        task.done ? `Desmarcar ${task.title}` : `Marcar ${task.title} como concluída`
                                      }
                                      onClick={async () => {
                                        await togglePetCheck(task.checkId, Boolean(task.done))
                                        setHelp((current) =>
                                          current?.checkId === task.checkId
                                            ? { ...current, done: !task.done }
                                            : current,
                                        )
                                      }}
                                    >
                                      {task.done ? '✓' : ''}
                                    </button>
                                    <button
                                      type="button"
                                      className="pet-task-main"
                                      aria-expanded={help?.checkId === task.checkId}
                                      onClick={() => setHelp((current) => (current?.checkId === task.checkId ? null : task))}
                                    >
                                      <span className="pet-task-copy">
                                        <strong>{task.title}</strong>
                                        {task.esperar ? <span>Espere {task.waitUntil}</span> : null}
                                      </span>
                                      <span className="pet-task-side">
                                        {task.agora ? (
                                          <em className="acao-agora-count">
                                            <IconAlert />
                                            Fazer agora
                                          </em>
                                        ) : null}
                                        {task.adiantar ? (
                                          <em className="acao-tone-icon" aria-label="Adiantar">
                                            <IconAdvance />
                                          </em>
                                        ) : null}
                                        {task.esperar ? (
                                          <em className="acao-tone-icon">
                                            <IconClock />
                                            Espere
                                          </em>
                                        ) : null}
                                        {task.esperar ? null : (
                                          <span className="pet-task-go">{help?.checkId === task.checkId ? 'Fechar' : 'Ajuda'}</span>
                                        )}
                                      </span>
                                    </button>
                                  </div>
                                  <HelpReveal open={help?.checkId === task.checkId}>
                                    {help?.checkId === task.checkId ? (
                                      <PetHelpDialog
                                        key={task.checkId}
                                        inline
                                        task={task}
                                        onClose={() => setHelp(null)}
                                        onDone={async () => {
                                          await togglePetCheck(task.checkId, Boolean(task.done))
                                          setHelp(null)
                                        }}
                                      />
                                    ) : null}
                                  </HelpReveal>
                                </li>
                              ))}
                            </ol>
                          ) : null}
                        </section>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </article>
        )
      })}

    </section>
    </>
  )
}
