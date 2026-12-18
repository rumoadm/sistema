import { useMemo, useState } from 'react'
import { patchIntakeAnswers, togglePetCheck } from '../../lib/session'
import {
  buildPetsPlan,
  emptyPet,
  isPetPlanActive,
  isPetSimulation,
  petDisplayName,
  PONTOS_ENTRADA_PET,
} from './petPlan'
import { PetHelpDialog } from './PetHelpDialog'
import './pets.css'

function Field({ label, children }) {
  return (
    <label className="pet-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

export function PetPlanSection({ answers, checks = {} }) {
  const [help, setHelp] = useState(null)
  const [busy, setBusy] = useState(false)
  const plan = useMemo(() => buildPetsPlan(answers, checks), [answers, checks])

  if (!isPetPlanActive(answers)) return null

  const simulation = isPetSimulation(answers)
  const pets = Array.isArray(answers.pets) ? answers.pets.filter((pet) => !pet.archived) : []

  async function savePets(nextPets) {
    setBusy(true)
    const result = await patchIntakeAnswers({ pets: nextPets })
    setBusy(false)
    return result
  }

  async function updatePet(petId, patch) {
    const all = Array.isArray(answers.pets) ? answers.pets : []
    const next = all.map((pet) => (pet.id === petId ? { ...pet, ...patch } : pet))
    return savePets(next)
  }

  async function addPet() {
    const all = Array.isArray(answers.pets) ? answers.pets : []
    return savePets([...all, emptyPet({ name: '', archived: false })])
  }

  if (!plan.pets.length) {
    return (
      <section className="pet-plan" aria-label="Viagem com meu pet">
        <div className="pet-plan-head">
          <h2>Viagem com meu pet</h2>
          <p>
            Algumas etapas precisam começar meses antes do voo. Vamos descobrir por onde começar,
            mesmo se você ainda não comprou a passagem.
          </p>
          <button type="button" className="btn" disabled={busy} onClick={addPet}>
            Montar o plano do meu pet
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="pet-plan" aria-label={plan.sectionTitle}>
      <div className="pet-plan-head">
        <h2>{plan.sectionTitle}</h2>
        {simulation ? (
          <p className="pet-sim-note">
            Simulação: você ainda não decidiu se o pet vai. As tarefas aparecem para estudar o
            caminho, sem serem obrigatórias.
          </p>
        ) : (
          <p>
            Corre em paralelo ao passaporte e à procura de trabalho. Não espere o visto do tutor
            para começar.
          </p>
        )}
        {plan.atualizadoEm ? <p className="pet-updated">Atualizado em {plan.atualizadoEm}</p> : null}
      </div>

      {plan.pets.map((block) => {
        const pet = block.pet
        return (
          <article key={pet.id} className="pet-card">
            <header className="pet-card-head">
              <h3>Viagem com {petDisplayName(pet)}</h3>
              {block.next ? (
                <p className="pet-next-line">
                  Próxima ação: <strong>{block.next.title}</strong>
                </p>
              ) : (
                <p className="pet-next-line">Nenhuma tarefa aberta nesta ficha.</p>
              )}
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
                <select
                  value={pet.shortSnout || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { shortSnout: event.target.value })}
                >
                  <option value="">Não sei</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </select>
              </Field>
              <Field label="É cão de assistência?">
                <select
                  value={pet.assistance || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { assistance: event.target.value })}
                >
                  <option value="">Não sei</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </select>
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
                <select
                  value={pet.chip || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { chip: event.target.value })}
                >
                  <option value="">Não sei</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </select>
              </Field>
              <Field label="Já tomou a vacina contra a raiva?">
                <select
                  value={pet.rabies || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { rabies: event.target.value })}
                >
                  <option value="">Não sei</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </select>
              </Field>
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
                  <option value="">Não sei</option>
                  <option value="primeira">Primeira dose</option>
                  <option value="reforco">Reforço no prazo</option>
                </select>
              </Field>
              <Field label="Já fez o exame de sangue (sorologia)?">
                <select
                  value={pet.titer || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { titer: event.target.value })}
                >
                  <option value="">Não sei</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </select>
              </Field>
              <Field label="Data da coleta do sangue">
                <input
                  type="date"
                  value={pet.titerCollectDate || ''}
                  disabled={busy}
                  onChange={(event) => updatePet(pet.id, { titerCollectDate: event.target.value })}
                />
              </Field>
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
                  <option value="">Ainda não</option>
                  <option value="sim">Sim</option>
                  <option value="nao">Não</option>
                </select>
              </Field>
            </div>

            {block.timeline?.insufficient ? (
              <p className="pet-alert" role="status">
                Mesmo começando hoje, o prazo do exame de {petDisplayName(pet)} pode ir além da data
                escolhida. Veja outras datas antes de comprar ou remarcar. Não sugerimos simplesmente
                despachar o pet semanas depois do dono.
              </p>
            ) : null}

            <ol className="pet-tasks">
              {block.tasks.map((task) => (
                <li key={task.checkId}>
                  <button
                    type="button"
                    className={['pet-task', task.done ? 'is-done' : ''].filter(Boolean).join(' ')}
                    onClick={() => setHelp(task)}
                  >
                    <span className="pet-task-mark" aria-hidden="true">
                      {task.done ? '✓' : ''}
                    </span>
                    <span className="pet-task-copy">
                      <strong>{task.title}</strong>
                      <span>{task.detail}</span>
                    </span>
                    <span className="pet-task-go">Ajuda</span>
                  </button>
                </li>
              ))}
            </ol>
          </article>
        )
      })}

      <button type="button" className="btn ghost" disabled={busy} onClick={addPet}>
        Adicionar outro pet
      </button>

      {help ? (
        <PetHelpDialog
          key={help.checkId}
          task={help}
          onClose={() => setHelp(null)}
          onDone={async () => {
            await togglePetCheck(help.checkId, Boolean(help.done))
            setHelp(null)
          }}
        />
      ) : null}
    </section>
  )
}
