/** Postos de emissão de passaporte (PF) por UF.
 * Fonte: páginas de unidades da Polícia Federal (gov.br), consolidadas em set/2026.
 * Cidades sem posto usam a capital da UF ou um hub metropolitano.
 */

function normalizeCity(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** @type {Record<string, Array<{city: string, name: string, address: string, hours: string}>>} */
export const passportPostsByUf = {
  AC: [
    { city: "Rio Branco", name: "Superintendência Regional da PF no Acre – Núcleo de Passaportes (NUPAS)", address: "Rod. BR 364, nº 3501, Bairro Portal da Amazônia, Rio Branco/AC, CEP 69915-630 (endereço da unidade da PF)", hours: "7h30 às 11h30 e 13h30 às 17h30 (sexta até 16h30)" },
    { city: "Cruzeiro do Sul", name: "Delegacia da PF em Cruzeiro do Sul – Passaportes", address: "Rua Minas Gerais, 350, Bairro do Alumínio, Cruzeiro do Sul/AC, CEP 69.980-000 (endereço da unidade da PF)", hours: "7h30 às 11h30 e 13h30 às 17h30" },
    { city: "Epitaciolândia", name: "Delegacia da PF em Epitaciolândia – Passaportes", address: "Av. Santos Dumont, 2.000, Centro, Epitaciolândia/AC, CEP 69.934-000 (endereço da unidade da PF)", hours: "7h40 às 11h30 e 13h30 às 17h30" },
  ],
  AL: [
    { city: "Maceió", name: "Posto de Emissão de Passaportes (PEP) na Central Já! do Maceió Shopping", address: "Maceió Shopping, 1º andar – Av. Comendador Gustavo Paiva, nº 2990, bairro Mangabeiras, Maceió/AL, CEP 57.032-901", hours: "8h às 17h" },
  ],
  AM: [
    { city: "Manaus", name: "Posto de Expedição de Passaporte PAC Studio 5 Shopping", address: "Av. Rodrigo Otávio, S/N, Japiim, Manaus/AM, CEP 69075-005", hours: "8h às 16h, sem pausa" },
    { city: "Manaus", name: "Posto de Expedição de Passaporte Shopping Parque Dez Mall", address: "Av. Tancredo Neves, 645, Parque 10 de Novembro, Manaus/AM, CEP 69054-700", hours: "8h às 16h, sem pausa" },
    { city: "Tabatinga", name: "Delegacia da PF em Tabatinga – Passaportes", address: "Av. da Amizade, 26, Bairro Ibirapuera, Tabatinga/AM, CEP 69640-000 (endereço da unidade da PF)", hours: "9h às 11h30 e 14h às 16h30" },
  ],
  AP: [
    { city: "Macapá", name: "Superintendência Regional da PF no Amapá – Núcleo de Passaportes (NUPAS)", address: "Entroncamento da Rodovia BR 210 com Rodovia Norte/Sul, Bairro Infraero, Macapá/AP, CEP 68908-910 (endereço da unidade da PF)", hours: "8h30 às 12h e 14h às 17h" },
    { city: "Oiapoque", name: "Delegacia da PF no Oiapoque – Passaportes", address: "Rua Barão do Rio Branco, 500, Centro, Oiapoque/AP, CEP 68980-000 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 18h" },
  ],
  BA: [
    { city: "Salvador", name: "Posto de Expedição de Passaporte SAC Shopping da Bahia", address: "Avenida Tancredo Neves, 148, Bairro Caminho das Árvores, Salvador/BA, CEP 41100-800", hours: "9h às 17h" },
    { city: "Salvador", name: "Central de Atendimento ao Público da Polícia Federal – Shopping Paralela", address: "Shopping Paralela, Piso G2 – Av. Luís Viana Filho, 8544, Alphaville, Salvador/BA, CEP 41730-101", hours: "9h às 17h" },
    { city: "Barreiras", name: "Delegacia da PF em Barreiras – Passaporte", address: "Avenida Barão do Rio Branco, 149, Bairro Vila Rica, Barreiras/BA, CEP 47813-010", hours: "8h às 11h30" },
    { city: "Ilhéus", name: "Posto de Expedição de Passaporte – PEP SAC Ilhéus", address: "Rua Eustáquio Bastos, nº 308 – Posto SAC, Sala 11, Centro, Ilhéus/BA, CEP 45653-020", hours: "8h às 15h" },
    { city: "Juazeiro", name: "Delegacia da PF em Juazeiro – Passaporte", address: "Rua Amazonas, nº 99, Bairro Santo Antônio, Juazeiro/BA, CEP 48903-240 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 17h" },
    { city: "Porto Seguro", name: "Delegacia da PF em Porto Seguro – Passaporte (Aeroporto)", address: "Aeroporto de Porto Seguro – Estrada do Aeroporto, S/N, Cidade Alta, Porto Seguro/BA, CEP 45.810-000", hours: "9h às 16h" },
    { city: "Vitória da Conquista", name: "Posto SAC Conquista II – Passaporte", address: "Avenida Olívia Flores, nº 2500, Bairro Candeias, Vitória da Conquista/BA, CEP 45.028-610", hours: "9h às 12h e 13h às 18h" },
    { city: "Feira de Santana", name: "Posto de Expedição de Passaporte – SAC Feira de Santana", address: "Rua Vasco Filho, nº 23, Bairro Centro, Feira de Santana/BA, CEP 44001-400", hours: "8h às 17h" },
  ],
  CE: [
    { city: "Fortaleza", name: "Posto de Expedição de Passaporte – Shopping Iguatemi Bosque (Alameda de Serviços)", address: "Av. Washington Soares, 85, Edson Queiroz, Fortaleza/CE, CEP 60811-341 – Alameda de Serviços", hours: "8h às 16h50" },
    { city: "Juazeiro do Norte", name: "Delegacia da PF em Juazeiro do Norte – Passaporte", address: "Av. Pres. Castelo Branco, nº 400, Bairro Romeirão, Juazeiro do Norte/CE, CEP 63050-480", hours: "8h às 12h" },
    { city: "Sobral", name: "Delegacia da PF em Sobral – Passaporte", address: "Rua Padre Anchieta, S/N, Centro de Convenções de Sobral, Campos Velhos, Sobral/CE, CEP 62030-240", hours: "8h às 12h" },
  ],
  DF: [
    { city: "Brasília", name: "Núcleo de Passaportes (NUPAS) – Delegacia de Polícia de Migração, Aeroporto Internacional de Brasília", address: "Aeroporto Internacional de Brasília – Prédio da Engenharia e Manutenção da Inframerica, 1º andar", hours: "8h às 18h" },
    { city: "Riacho Fundo I", name: "Posto de Expedição de Passaporte – Posto Na Hora Riacho Fundo I", address: "QN 7, AE 1 (2º andar) – Shopping Riacho Mall, Riacho Fundo I/DF", hours: "7h às 19h" },
    { city: "Brasília", name: "Posto de Expedição de Passaporte – Posto Na Hora Empresarial Venâncio", address: "Setor Comercial Sul, Quadra 08, Edifício Venâncio 2000, Bloco B, nº 60, Sala 340", hours: "9h às 18h" },
  ],
  ES: [
    { city: "Vila Velha", name: "Núcleo de Passaportes (NUPAS) – Delegacia de Migração, shopping na Praia da Costa", address: "Shopping, Av. Dr. Olivio Lira, 353, Praia da Costa, Vila Velha/ES, CEP 29101-950", hours: "7h30 às 19h" },
    { city: "Cachoeiro de Itapemirim", name: "Delegacia da PF em Cachoeiro de Itapemirim – Passaportes", address: "Av. Domingos Alcino Dadalto, nº 367, IBC, Cachoeiro de Itapemirim/ES, CEP 29315-314 (endereço da unidade da PF)", hours: "8h30 às 16h40" },
    { city: "São Mateus", name: "Delegacia da PF em São Mateus – Passaportes", address: "Rua DNER, nº 269, Santa Tereza, São Mateus/ES, CEP 29932-340 (endereço da unidade da PF)", hours: "8h30 às 17h" },
  ],
  GO: [
    { city: "Goiânia", name: "Posto de Expedição de Passaporte (PEP) – Vapt Vupt Shopping Bougainville", address: "Rua 9, nº 1855, Shopping Bougainville, Setor Marista, Goiânia/GO, CEP 74150-130", hours: "8h15 às 17h30" },
    { city: "Anápolis", name: "Vapt Vupt Anashopping – passaporte (Delegacia da PF em Anápolis)", address: "Avenida Universitária, nº 2221, Bairro Santa Isabel, Anápolis/GO, CEP 75083-350", hours: "8h às 16h" },
    { city: "Jataí", name: "Delegacia da PF em Jataí – Passaporte", address: "Rua Miranda de Carvalho, nº 2.478, Setor Epaminondas, Jataí/GO, CEP 75.805-080 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 17h" },
    { city: "Rio Verde", name: "Posto de Emissão de Passaporte – Vapt Vupt Buriti Shopping", address: "Rua O, nº 1.044, Residencial Jardim Campestre, Rio Verde/GO, CEP 75.907-681", hours: "8h às 17h" },
  ],
  MA: [
    { city: "São Luís", name: "Posto de Expedição de Passaporte (PEP) – Shopping da Ilha", address: "Shopping da Ilha, Avenida Daniel de La Touche, nº 987, Piso L4, Bairro Cohama, São Luís/MA, CEP 65074-115", hours: "9h às 17h" },
    { city: "Caxias", name: "Delegacia da PF em Caxias – Passaporte", address: "Rua do Parnazio, nº 676, Bairro Ponte, Caxias/MA, CEP 65609-620 (endereço da unidade da PF)", hours: "8h às 11h e 13h às 16h" },
    { city: "Imperatriz", name: "Delegacia da PF em Imperatriz – Passaporte", address: "Avenida Imperatriz, s/n, quadra 10, lote 10-A, Bairro Parque Planalto, Imperatriz/MA, CEP 65917-310 (endereço da unidade da PF)", hours: "9h às 11h30 e 14h às 17h" },
  ],
  MG: [
    { city: "Belo Horizonte", name: "Posto de Expedição de Passaporte – Ponteio Lar Shopping", address: "Ponteio Lar Shopping, Rodovia BR 356, nº 2500, 1º piso, loja 120 D, Bairro Santa Lúcia, Belo Horizonte/MG, CEP 30.320-901", hours: "8h15 às 19h (sexta até 18h)" },
    { city: "Confins", name: "Posto de Expedição de Passaporte (PEP) – Aeroporto Internacional Tancredo Neves", address: "Aeroporto de Confins, Rodovia MG-010, km 39, Confins/MG, CEP 33500-900", hours: "9h às 16h45" },
    { city: "Divinópolis", name: "Delegacia da PF em Divinópolis – Passaporte", address: "Rua Guaraci Carlos de Freitas, 710, bairro Santa Clara, Divinópolis/MG, CEP 35500-074", hours: "7h10 às 18h" },
    { city: "Governador Valadares", name: "Posto UAI GV Shopping – Passaporte", address: "Av. Dr. Raimundo Monteiro Resende, 330, Centro, Governador Valadares/MG, CEP 35.010-177", hours: "8h15 às 16h30" },
    { city: "Juiz de Fora", name: "Passaporte – Shopping Jardim Norte (Alameda de Serviços – G1)", address: "Av. Brasil, 6345, bairro Mariano Procópio, Juiz de Fora/MG, CEP 36.025-290", hours: "9h às 16h30" },
    { city: "Montes Claros", name: "PEP Montes Claros – Shopping Montes Claros", address: "Av. Donato Quintino, 90, bairro Cidade Nova, Montes Claros/MG, CEP 39.400-546", hours: "8h às 17h" },
    { city: "Uberaba", name: "Delegacia da PF em Uberaba – Passaporte", address: "Rua Delegado Agílio Monteiro, nº 10, bairro Parque do Mirante, Uberaba/MG, CEP 38.081-000 (endereço da unidade da PF)", hours: "8h às 11h45 e 14h às 16h45" },
    { city: "Uberlândia", name: "Passaporte – Alameda de Serviços (loja 612, acesso E2)", address: "Av. João Naves de Ávila, 1.331, loja 612, Alameda de Serviços, acesso pelo E2, bairro Santa Mônica, Uberlândia/MG, CEP 38408-902", hours: "13h às 19h" },
    { city: "Varginha", name: "Passaporte – UAI Varginha (Via Café Garden Shopping)", address: "Via Café Garden Shopping – Rua Humberto Pizzo, 999, bairro Jardim Canaã, Varginha/MG", hours: "8h às 16h" },
    { city: "Ipatinga", name: "PEP Ipatinga – Shopping Vale do Aço", address: "Av. Pedro Linhares Gomes, 3.900, 2º piso, bairro Industrial, Ipatinga/MG, CEP 35160-291", hours: "9h15 às 16h" },
  ],
  MS: [
    { city: "Campo Grande", name: "Posto de Expedição de Passaporte – Shopping Campo Grande", address: "Avenida Afonso Pena, 4.909, Campo Grande/MS, CEP 79031-900 – Shopping Campo Grande, 2º piso, ao lado das Lojas Riachuelo, entrada pela porta externa", hours: "13h às 18h" },
    { city: "Corumbá", name: "Delegacia da PF em Corumbá – Passaporte", address: "Praça da República, 51, Bairro Centro, Corumbá/MS, CEP 79301-140", hours: "8h às 12h" },
    { city: "Dourados", name: "Delegacia da PF em Dourados – Passaporte", address: "Rua Aziz Rasselen, 360, Bairro Vila Popular, Dourados/MS, CEP 79822-059", hours: "com agendamento" },
    { city: "Naviraí", name: "Delegacia da PF em Naviraí – Passaporte", address: "Avenida Mato Grosso, 1215, Bairro Centro, Naviraí/MS, CEP 79947-147", hours: "9h às 11h30 e 13h30 às 15h" },
    { city: "Ponta Porã", name: "Delegacia da PF em Ponta Porã – Passaporte", address: "Rua Antônio João, 1371, Bairro Centro, Ponta Porã/MS", hours: "com agendamento" },
    { city: "Três Lagoas", name: "Delegacia da PF em Três Lagoas – Passaporte (Shopping Três Lagoas)", address: "Shopping Três Lagoas – Avenida Jamil Jorge Salomão, nº 3.807, Bairro Portal das Araras, Três Lagoas/MS", hours: "9h às 16h" },
  ],
  MT: [
    { city: "Cuiabá", name: "Posto de Expedição de Passaporte – Shopping Goiabeiras", address: "R. Des. José Barros do Vale, 500, Duque de Caxias, Cuiabá/MT (Shopping Goiabeiras)", hours: "10h às 17h" },
    { city: "Barra do Garças", name: "Delegacia da PF em Barra do Garças – Passaportes", address: "Rua Simião Arraya, 377, Centro, Barra do Garças/MT, CEP 78600-000 (endereço da unidade da PF)", hours: "8h às 11h e 13h às 17h" },
    { city: "Cáceres", name: "Delegacia da PF em Cáceres – Passaportes", address: "Av. Getúlio Vargas, 2325, Bairro COC, Cáceres/MT, CEP 78210-904 (endereço da unidade da PF)", hours: "8h às 11h" },
    { city: "Rondonópolis", name: "Delegacia da PF em Rondonópolis – Passaportes", address: "Rua Sete de Setembro, 558, Bairro Vila Birigui, Rondonópolis/MT, CEP 78705-010 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 18h" },
    { city: "Sinop", name: "Posto da PF no Shopping Sinop", address: "veja no site oficial", hours: "10h às 16h" },
  ],
  PA: [
    { city: "Belém", name: "Posto de Expedição de Passaporte – Belém", address: "Av. Almirante Barroso, 3251, Belém/PA", hours: "8h às 17h" },
    { city: "Belém (região)", name: "Posto de Expedição de Passaporte – Shopping Metrópole", address: "Shopping Metrópole, térreo, Loja 103-J", hours: "8h às 17h" },
    { city: "Altamira", name: "PEP Shopping Serra Dourada", address: "Shopping Serra Dourada, Avenida Nova Altamira, nº 1851, Bairro Bela Vista, Altamira/PA, CEP 68.378-329", hours: "9h às 17h" },
    { city: "Marabá", name: "Passaporte – Shopping Pátio Marabá", address: "Shopping Pátio Marabá, Folha 30, Qd 15 – Rodovia Transamazônica (BR 230), Marabá/PA, CEP 68.507-445", hours: "10h às 12h e 13h às 16h, só segunda e terça" },
    { city: "Santarém", name: "Delegacia da PF em Santarém – Passaporte", address: "Avenida Presidente Vargas, 4343, Conjunto Jardim Liberdade, Casa 11, Liberdade, Santarém/PA, CEP 68040-310 (endereço da unidade da PF)", hours: "10h às 12h e 14h às 17h" },
    { city: "Redenção", name: "Delegacia da PF em Redenção – Passaporte", address: "Avenida Brasil, nº 2327, Morada da Paz, Redenção/PA, CEP 68553-052 (endereço da unidade da PF)", hours: "8h às 12h e 13h às 16h" },
  ],
  PB: [
    { city: "João Pessoa", name: "Superintendência Regional da PF na Paraíba – Núcleo de Passaportes (NUPAS)", address: "Rua Aviador Mário Vieira de Melo, 1350, Rodovia BR 230 km 16,5, João Agripino, João Pessoa/PB, CEP 58034-045 (endereço da unidade da PF)", hours: "8h às 17h" },
    { city: "Campina Grande", name: "Delegacia da PF em Campina Grande – Passaporte", address: "Av. Severino Bezerra Cabral, s/nº, Mirante, Campina Grande/PB (endereço da unidade da PF)", hours: "8h às 16h" },
    { city: "Patos", name: "Delegacia da PF em Patos – Passaporte (Patos Shopping)", address: "Patos Shopping – R. Horácio Nóbrega, 347, Belo Horizonte, Patos/PB, CEP 58704-000", hours: "8h às 14h" },
  ],
  PE: [
    { city: "Recife", name: "PEP Shopping RioMar", address: "veja no site oficial", hours: "10h às 18h20" },
    { city: "Salgueiro", name: "Delegacia da PF em Salgueiro – Passaporte", address: "Rua Carlos Soares de Brito, 206, Centro, Salgueiro/PE, CEP 56.000-000 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 17h" },
    { city: "Petrolina", name: "Posto de Emissão de Passaporte em Petrolina (PEP/PTN)", address: "veja no site oficial", hours: "8h às 17h" },
    { city: "Caruaru", name: "Posto de Emissão de Passaportes – Caruaru Shopping", address: "Av. Adjar da Silva Casé, 800, Indianópolis, Caruaru/PE, CEP 55024-740", hours: "com agendamento" },
  ],
  PI: [
    { city: "Teresina", name: "Delegacia de Polícia de Migração – Shopping Rio Poty (emissão e retirada de passaporte)", address: "Shopping Rio Poty, Piso L1, Avenida Marechal Castelo Branco, 911, Porenquanto, Teresina/PI", hours: "9h às 16h" },
    { city: "Parnaíba", name: "Delegacia da PF em Parnaíba – Passaporte (UPAS)", address: "Av. São Sebastião, 2055, Bairro de Fátima, Parnaíba/PI, CEP 64202-020", hours: "8h às 11h e 14h às 17h" },
  ],
  PR: [
    { city: "Curitiba", name: "Posto de Expedição de Passaporte (agendamento pela internet)", address: "Av. do Batel, 1868, Piso L3, Loja 332/333, Batel, Curitiba/PR, CEP 80420-090", hours: "", hoursConfirmed: false },
    { city: "Cascavel", name: "Delegacia da PF em Cascavel – Passaporte", address: "Rua Paraná, 1284, Centro, Cascavel/PR, CEP 85812-010 — confira no agendamento se este é o posto de atendimento", hours: "", hoursConfirmed: false },
    { city: "Foz do Iguaçu", name: "Delegacia da PF em Foz do Iguaçu – Passaporte", address: "Avenida Paraná, 3471, Jardim Pólo Centro, Foz do Iguaçu/PR, CEP 85.863-469 — confira no agendamento", hours: "", hoursConfirmed: false },
    { city: "Guaíra", name: "Delegacia da PF em Guaíra – Passaporte", address: "Praça Castelo Branco, 200, Centro, Guaíra/PR, CEP 85.980-000 — confira no agendamento", hours: "", hoursConfirmed: false },
    { city: "Guarapuava", name: "Delegacia da PF em Guarapuava – Passaporte", address: "Rua Professor Becker, 1950, Centro, Guarapuava/PR, CEP 85010-170", hours: "8h às 12h e 14h às 17h" },
    { city: "Londrina", name: "Passaporte – Londrina Norte Shopping", address: "Londrina Norte Shopping, Rua Américo Deolindo Garla, 224, Pacaembu, Londrina/PR", hours: "8h às 12h e 13h às 16h30" },
    { city: "Maringá", name: "Passaporte – Catuaí Shopping", address: "Av. Colombo, 9161, Parque Industrial Bandeirantes, Maringá/PR, CEP 87070-000 – Catuaí Shopping", hours: "10h às 17h" },
    { city: "Paranaguá", name: "Delegacia da PF em Paranaguá – Passaporte", address: "Rua Manoel Bonifácio, 309, Centro Histórico, Paranaguá/PR, CEP 83.203-150", hours: "com agendamento" },
    { city: "Ponta Grossa", name: "Delegacia da PF em Ponta Grossa – Passaporte", address: "Rua Maria Rita Perpétuo da Cruz, 11, Oficinas, Ponta Grossa/PR, CEP 84.035-780 (Prédio da Justiça do Trabalho)", hours: "8h às 12h e 13h às 16h30" },
  ],
  RJ: [
    { city: "Rio de Janeiro", name: "Núcleo de Passaportes (NUPAS) – Aeroporto Santos Dumont", address: "Praça Senador Salgado Filho, s/nº, 2º pavimento do Terminal de Embarque, Centro, Rio de Janeiro/RJ, CEP 20021-340", hours: "7h às 17h" },
    { city: "Rio de Janeiro", name: "Posto de Expedição de Passaporte Via Parque – Barra da Tijuca", address: "Avenida Ayrton Senna, 3000, sala 2118, Barra da Tijuca, Rio de Janeiro/RJ, CEP 22775-904", hours: "10h às 20h" },
    { city: "Rio de Janeiro", name: "Posto de Expedição de Passaporte Rio Sul – Botafogo", address: "Shopping Rio Sul – Rua Lauro Müller, 116, G3/Piso 6, Setor Amarelo, Botafogo, Rio de Janeiro/RJ, CEP 22290-160", hours: "10h às 20h" },
    { city: "Rio de Janeiro", name: "Posto de Expedição de Passaporte Leblon", address: "Shopping Leblon – Av. Afrânio de Melo Franco, 290, Piso 0, Leblon, Rio de Janeiro/RJ, CEP 22430-060", hours: "10h às 20h" },
    { city: "Rio de Janeiro", name: "Posto de Expedição de Passaporte Galeão – Aeroporto Internacional Tom Jobim", address: "Av. Vinte de Janeiro, s/nº, 3º piso do Terminal 1, Ilha do Governador, Galeão, Rio de Janeiro/RJ, CEP 21941-570", hours: "9h às 16h" },
    { city: "Cabo Frio", name: "Posto de Expedição de Passaporte – Aeroporto de Cabo Frio", address: "Aeroporto Internacional de Cabo Frio – Estrada Velha do Arraial do Cabo, s/nº, Praia Sudoeste, Cabo Frio/RJ, CEP 28905-970", hours: "9h às 12h e 14h às 17h" },
    { city: "Angra dos Reis", name: "Delegacia da PF em Angra dos Reis – Passaporte", address: "Rua Benedito Pereira da Rocha, 463, Casa A, Balneário, Angra dos Reis/RJ, CEP 23906-250 (endereço da unidade da PF)", hours: "9h às 17h" },
    { city: "Campos dos Goytacazes", name: "Delegacia da PF em Campos dos Goytacazes – Passaporte", address: "Rua Barão de Miracema, 158, Centro, Campos dos Goytacazes/RJ, CEP 28035-300 (endereço da unidade da PF)", hours: "9h às 17h" },
    { city: "Macaé", name: "Delegacia da PF em Macaé – Passaporte", address: "Avenida Camilo Nogueira da Gama, 230, Botafogo, Macaé/RJ, CEP 27947-280 (endereço da unidade da PF)", hours: "8h às 17h" },
    { city: "Niterói", name: "Delegacia da PF em Niterói – Passaporte", address: "Praça Fonseca Ramos, s/n, Centro, Niterói/RJ, CEP 24030-020 (endereço da unidade da PF)", hours: "10h às 18h50" },
    { city: "Nova Iguaçu", name: "Delegacia da PF em Nova Iguaçu – Passaporte", address: "Rua Iracema Soares Pereira Junqueira, 25, Centro, Nova Iguaçu/RJ, CEP 26210-260 (endereço da unidade da PF)", hours: "8h às 16h" },
    { city: "Volta Redonda", name: "Delegacia da PF em Volta Redonda – Passaporte", address: "Av. Sete de Setembro, 94, Aterrado, Volta Redonda/RJ, CEP 27213-160 (endereço da unidade da PF)", hours: "10h às 18h" },
  ],
  RN: [
    { city: "Natal", name: "Superintendência Regional da PF no RN – Núcleo de Passaportes (NUPAS)", address: "Rua Dr. Lauro Pinto, 155, Lagoa Nova, Natal/RN, CEP 59064-250", hours: "8h às 17h, sem pausa" },
    { city: "Mossoró", name: "Delegacia da PF em Mossoró – Passaporte", address: "Rua Raimundo Leão de Moura, 151, Nova Betânia, Mossoró/RN, CEP 59611-320 (por trás do SESC)", hours: "8h às 12h e 13h às 15h" },
  ],
  RO: [
    { city: "Porto Velho", name: "Superintendência Regional da PF em Rondônia – Núcleo de Passaportes (NUPAS)", address: "Av. Lauro Sodré, 2905, Bairro Costa e Silva, Porto Velho/RO, CEP 76802-449 (endereço da unidade da PF)", hours: "8h às 17h30" },
    { city: "Guajará-Mirim", name: "Delegacia da PF em Guajará-Mirim – Passaporte", address: "Av. Duque de Caxias, 898-1016, Bairro Santa Luzia, Guajará-Mirim/RO, CEP 76.850-000 (endereço da unidade da PF)", hours: "8h às 12h e 13h às 17h" },
    { city: "Ji-Paraná", name: "Delegacia da PF em Ji-Paraná – Passaporte", address: "Rua Engenheiro Manfredo Barata Almeida da Fonseca, nº 262, Bairro Aurélio Bernardi, Ji-Paraná/RO (endereço da unidade da PF)", hours: "8h às 12h e 13h às 17h" },
    { city: "Vilhena", name: "Delegacia da PF em Vilhena – Passaporte", address: "Av. 15 de Novembro, 3485, Vilhena/RO, CEP 76980-000 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 17h" },
  ],
  RR: [
    { city: "Boa Vista", name: "Superintendência Regional da PF em Roraima – Núcleo de Passaportes (NUPAS)", address: "Avenida Brasil, nº 551, bairro 13 de Setembro, Boa Vista/RR, CEP 69308-050 (endereço da unidade da PF)", hours: "com agendamento" },
    { city: "Pacaraima", name: "Delegacia da PF em Pacaraima – Passaporte", address: "Av. Brasil, s/n, BR-174, Pacaraima/RR, CEP 69345-000 (Delegacia Nova) (endereço da unidade da PF)", hours: "8h às 18h (sexta até 17h)" },
  ],
  RS: [
    { city: "Porto Alegre", name: "Posto de Expedição de Passaporte Pontal Shopping", address: "Av. Padre Cacique, 2893, Porto Alegre/RS, CEP 90810-240", hours: "7h às 19h" },
    { city: "Bagé", name: "Delegacia da PF em Bagé – Passaporte", address: "Avenida Presidente Vargas, 350, Centro, Bagé/RS, CEP 96400-410 (endereço da unidade da PF)", hours: "9h às 12h e 14h às 17h" },
    { city: "Caxias do Sul", name: "Posto de Expedição de Passaporte Shopping Villagio Caxias", address: "Rodovia RSC 453, km 3,5, 2780, Edifício Office 1, 5º andar, Caxias do Sul/RS", hours: "10h às 16h" },
    { city: "Santa Vitória do Palmar", name: "Delegacia da PF em Chuí – Passaportes (sede em Santa Vitória do Palmar)", address: "Rua General Canabarro, 330, Santa Vitória do Palmar/RS, CEP 96230-000 (endereço da unidade da PF)", hours: "9h às 12h e 14h às 17h" },
    { city: "Jaguarão", name: "Delegacia da PF em Jaguarão – Passaportes", address: "Avenida Júlio de Castilhos, 1572, Jaguarão/RS, CEP 96300-000 (endereço da unidade da PF)", hours: "14h às 17h" },
    { city: "Passo Fundo", name: "Posto de Expedição de Passaporte e Atendimento ao Imigrante Bourbon Passo Fundo", address: "Avenida Brasil Leste, 200, Entrada 2, Loja 45, Petrópolis, Passo Fundo/RS, CEP 99050-000", hours: "9h às 12h e 13h às 16h" },
    { city: "Pelotas", name: "Delegacia da PF em Pelotas – Passaportes (Shopping Pelotas)", address: "Shopping Pelotas – Av. Ferreira Viana, 1526, Areal, Pelotas/RS, CEP 96085-000", hours: "8h45 às 12h e 13h30 às 17h" },
    { city: "Rio Grande", name: "Delegacia da PF em Rio Grande – Passaportes", address: "Rua General Osório, 512, Centro, Rio Grande/RS, CEP 96200-400 (endereço da unidade da PF)", hours: "9h às 12h e 14h às 17h" },
    { city: "Santa Cruz do Sul", name: "Delegacia da PF em Santa Cruz do Sul – Passaportes", address: "Rua Coronel Oscar Rafael Jost, 2117, Bairro Avenida, Santa Cruz do Sul/RS, CEP 96815-010 (endereço da unidade da PF)", hours: "7h às 13h e 14h às 17h" },
    { city: "Santa Maria", name: "Delegacia da PF em Santa Maria – Passaportes", address: "Rua Vale Machado, 1361, Centro, Santa Maria/RS, CEP 97010-530 (endereço da unidade da PF)", hours: "8h às 14h" },
    { city: "Santana do Livramento", name: "Delegacia da PF em Santana do Livramento – Passaportes", address: "Rua Silveira Martins, 1257, Centro, Santana do Livramento/RS, CEP 97573-625 (endereço da unidade da PF)", hours: "9h às 12h e 14h às 17h30" },
    { city: "Santo Ângelo", name: "Delegacia da PF em Santo Ângelo – Passaportes", address: "Avenida São João, 555, Santo Ângelo/RS, CEP 98801-400 (endereço da unidade da PF)", hours: "8h30 às 12h e 13h30 às 17h" },
    { city: "São Borja", name: "Delegacia da PF em São Borja – Passaportes", address: "Rua Vereador Alberto Rocha Benevenuto, 3126, Passo, São Borja/RS, CEP 97670-000 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 18h" },
    { city: "Uruguaiana", name: "Delegacia da PF em Uruguaiana – Passaportes", address: "Rua Andradas, 1878, Uruguaiana/RS, CEP 97502-360 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 18h" },
  ],
  SC: [
    { city: "Florianópolis", name: "Posto de Emissão de Passaportes (PEP) – Floripa Shopping", address: "Floripa Shopping, térreo, loja 132 – Rodovia SC-401, nº 3116, Bairro Saco Grande, Florianópolis/SC", hours: "10h às 17h" },
    { city: "Chapecó", name: "Passaporte – Shopping Pulse (salas 35 e 36)", address: "Avenida Luizinho Vaccaro, nº 462, Bairro Millenium, Chapecó/SC", hours: "9h30 às 17h30, sem pausa" },
    { city: "Criciúma", name: "Passaporte – Nações Shopping", address: "Avenida Jorge Elias de Lucca, 677, Nossa Senhora da Salete, Criciúma/SC", hours: "10h às 17h" },
    { city: "Dionísio Cerqueira", name: "Delegacia da PF em Dionísio Cerqueira – Passaporte", address: "Rua Felipe Schmidt, 740, Centro, Dionísio Cerqueira/SC, CEP 89.950-000 (endereço da unidade da PF)", hours: "8h30 às 11h30 e 13h30 às 17h" },
    { city: "Itajaí", name: "Posto de Expedição de Passaporte Itajaí Shopping", address: "Rua Samuel Heusi, nº 234, Bairro Centro, Itajaí/SC", hours: "10h às 17h" },
    { city: "Blumenau", name: "Posto de Expedição de Passaporte Shopping Park Europeu", address: "Rod. Paul Fritz Kuehnrich, nº 1.600, Itoupava Norte, Blumenau/SC", hours: "10h às 17h15" },
    { city: "Joinville", name: "Passaporte – Shopping Garten", address: "Av. Rolf Wiest, nº 333, Bom Retiro, Joinville/SC", hours: "10h às 17h" },
    { city: "Lages", name: "Delegacia da PF em Lages – Passaporte", address: "Rua Artur Bernardes, 427, Bairro Conta Dinheiro, Lages/SC, CEP 88.508-614 (endereço da unidade da PF)", hours: "8h às 12h e 13h às 17h" },
  ],
  SE: [
    { city: "Aracaju", name: "Núcleo de Passaportes (NUPAS) – RioMar Shopping", address: "2º piso do RioMar Shopping – Av. Delmiro Gouveia, 400, Coroa do Meio, Aracaju/SE, CEP 49035-500", hours: "8h às 16h" },
  ],
  SP: [
    { city: "São Paulo", name: "Posto de Expedição de Passaporte – Superintendência da PF (Lapa de Baixo)", address: "Rua Hugo D&#39;Antola, 95, Lapa de Baixo, São Paulo/SP, CEP 05038-090", hours: "9h às 17h" },
    { city: "São Paulo", name: "PEP Shopping Ibirapuera – Moema", address: "Av. Ibirapuera, 3103, Indianópolis, São Paulo/SP, CEP 04029-902", hours: "10h às 17h30" },
    { city: "São Paulo", name: "PEP Shopping Mooca", address: "R. Cap. Pacheco e Chaves, 313, Vila Prudente, São Paulo/SP, CEP 03126-000", hours: "10h às 17h30" },
    { city: "São Paulo", name: "PEP Shopping Eldorado – Pinheiros", address: "Avenida Rebouças, 3970, 1º subsolo, Pinheiros, São Paulo/SP, CEP 05402-600", hours: "10h às 17h30" },
    { city: "São Paulo", name: "PEP Shopping Santana Parque", address: "R. Conselheiro Moreira de Barros, 2780, Lauzane Paulista, São Paulo/SP, CEP 02430-001", hours: "10h às 17h30" },
    { city: "São Paulo", name: "PEP Shopping West Plaza – Barra Funda", address: "Av. Francisco Matarazzo, s/n, 1º andar, Bloco B, Água Branca, São Paulo/SP, CEP 01141-060", hours: "10h às 17h30" },
    { city: "São Paulo", name: "PEP Market Place Shopping", address: "Av. Dr. Chucri Zaidan, 902, Vila Cordeiro, São Paulo/SP, CEP 04583-110", hours: "10h às 17h30" },
    { city: "Guarulhos", name: "PEP Shopping Maia Guarulhos", address: "Piso P3 – Av. Bartolomeu de Carlos, 230, 4º andar, Jardim Flor da Montanha, Guarulhos/SP, CEP 07097-420", hours: "10h às 17h30" },
    { city: "Guarulhos", name: "Posto de Expedição de Passaporte – Aeroporto de Guarulhos", address: "Rod. Hélio Smidt, s/n, Terminal III, piso Desembarque Térreo, Guarulhos/SP, CEP 07190-100", hours: "8h às 17h" },
    { city: "Santo André", name: "PEP Shopping ABC", address: "Av. Pereira Barreto, 42, Vila Gilda, Santo André/SP, CEP 09190-210", hours: "10h às 17h30" },
    { city: "Barueri", name: "PEP Shopping Flamingo Alphaville", address: "Alameda Araguaia, 762, 1º andar, Alphaville, Barueri/SP, CEP 06455-010", hours: "10h às 17h" },
    { city: "Araçatuba", name: "Delegacia da PF em Araçatuba – Passaportes", address: "Av. Brasília, 2.212, Jardim Nova Iorque, Araçatuba/SP, CEP 16018-000 (endereço da unidade da PF)", hours: "com agendamento" },
    { city: "Araraquara", name: "Delegacia da PF em Araraquara – Passaportes", address: "Av. Maria Antonia Camargo de Oliveira, 3013, Vila Ferroviária, Araraquara/SP, CEP 14802-330 (endereço da unidade da PF)", hours: "8h às 11h e 13h às 16h" },
    { city: "Bauru", name: "PEP Boulevard Shopping Bauru", address: "Rua General Marcondes Salgado, 11-39, Chácara das Flores, Bauru/SP, CEP 17013-113", hours: "10h às 18h" },
    { city: "Campinas", name: "PEP Shopping Bandeiras", address: "Av. John Boyd Dunlop, 3900, Loja 6, Jardim Ipaussurama, Campinas/SP, CEP 13060-803", hours: "12h às 17h" },
    { city: "Campinas", name: "PEP Aeroporto de Viracopos", address: "Rodovia Santos Dumont, km 66, Parque Viracopos, Campinas/SP, CEP 13.052-970", hours: "8h às 16h" },
    { city: "Lorena", name: "Passaportes – Eco Valle Shopping (Delegacia da PF de Cruzeiro)", address: "Est. Chiquito de Aquino, 46, Santa Lucrécia, Loja 186/187, Lorena/SP, CEP 12612-550", hours: "10h às 17h35" },
    { city: "Jales", name: "Delegacia da PF em Jales – Passaportes", address: "Av. Juscelino Kubitschek de Oliveira, 197, Jales/SP, CEP 15700-214 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 17h" },
    { city: "Marília", name: "PEP Shopping Esmeralda", address: "Av. das Esmeraldas, 701, Tangará, Marília/SP, CEP 17516-000", hours: "10h às 13h e 14h às 18h" },
    { city: "Piracicaba", name: "PEP Shopping Piracicaba", address: "Av. Limeira, 722, Bairro Areião, Piracicaba/SP, CEP 13414-900", hours: "10h às 17h" },
    { city: "Ribeirão Preto", name: "PEP Shopping Iguatemi", address: "Av. Luiz Eduardo de Toledo Prado, nº 900, Vila do Golf, Ribeirão Preto/SP, CEP 14027-250", hours: "10h às 17h" },
    { city: "Santos", name: "Posto de Emissão de Passaportes – Shopping Miramar", address: "R. Euclides da Cunha, 21, Gonzaga, Santos/SP, CEP 11065-900", hours: "10h às 18h" },
    { city: "São José do Rio Preto", name: "Delegacia da PF em São José do Rio Preto – Passaportes", address: "Av. Arthur Nonato, 7077, Jardim Maracanã, São José do Rio Preto/SP, CEP 15092-000 (endereço da unidade da PF)", hours: "com agendamento" },
    { city: "São José dos Campos", name: "PEP Madrid Open Mall", address: "Av. Shishima Hifumi, 1871, Urbanova, São José dos Campos/SP, CEP 12244-390", hours: "9h às 16h30" },
    { city: "São Sebastião", name: "Delegacia da PF em São Sebastião – Passaportes", address: "Rua Fabio Cassio, nº 18, Porto Grande, São Sebastião/SP, CEP 11608-242 (endereço da unidade da PF)", hours: "9h às 12h e 14h às 17h" },
    { city: "Sorocaba", name: "PEP Shopping Iguatemi Esplanada", address: "Av. Gisele Constantino, 1850, Parque Bela Vista, Sorocaba/SP, CEP 18110-650", hours: "10h às 18h" },
    { city: "Sorocaba", name: "PEP Aeroporto Sorocaba", address: "Av. Santos Dumont, 1285, Jd. Ana Maria, Sorocaba/SP, CEP 18065-290", hours: "9h às 17h" },
    { city: "Presidente Prudente", name: "Delegacia da PF em Presidente Prudente – Passaportes", address: "Avenida Luis Cezário, nº 380, Jardim Colina, Presidente Prudente/SP, CEP 19061-145 (endereço da unidade da PF)", hours: "8h às 12h e 14h às 16h30" },
  ],
  TO: [
    { city: "Palmas", name: "Central de Atendimento ao Público da Polícia Federal – Capim Dourado Shopping", address: "Capim Dourado Shopping, Avenida NS-5, Quadra 107, Lote 1, loja 10, Setor Sul, Palmas/TO", hours: "10h às 18h" },
    { city: "Araguaína", name: "Central de Atendimento ao Público da Polícia Federal – PronTO Lago Center Shopping", address: "veja no site oficial", hours: "10h às 18h" },
  ],
}

/** Capital / hub padrão por UF quando a cidade não tem posto. */
export const passportHubByUf = {
  AC: "Rio Branco",
  AL: "Maceió",
  AP: "Macapá",
  AM: "Manaus",
  BA: "Salvador",
  CE: "Fortaleza",
  DF: "Brasília",
  ES: "Vitória",
  GO: "Goiânia",
  MA: "São Luís",
  MT: "Cuiabá",
  MS: "Campo Grande",
  MG: "Belo Horizonte",
  PA: "Belém",
  PB: "João Pessoa",
  PR: "Curitiba",
  PE: "Recife",
  PI: "Teresina",
  RJ: "Rio de Janeiro",
  RN: "Natal",
  RS: "Porto Alegre",
  RO: "Porto Velho",
  RR: "Boa Vista",
  SC: "Florianópolis",
  SP: "São Paulo",
  SE: "Aracaju",
  TO: "Palmas",
}

/** Cidades sem posto → cidade-hub que tem posto (mesma UF). */
const nearbyHubByUf = {
  BA: {
    "camacari": "Salvador",
    "lauro de freitas": "Salvador",
    "simoes filho": "Salvador",
  },
  CE: {
    "caucaia": "Fortaleza",
    "maracanau": "Fortaleza",
    "maranguape": "Fortaleza",
  },
  DF: {
    "aguas claras": "Brasília",
    "ceilandia": "Brasília",
    "gama": "Brasília",
    "samambaia": "Brasília",
    "sobradinho": "Brasília",
    "taguatinga": "Brasília",
  },
  GO: {
    "aparecida de goiania": "Goiânia",
    "senador canedo": "Goiânia",
    "trindade": "Goiânia",
  },
  MG: {
    "betim": "Belo Horizonte",
    "contagem": "Belo Horizonte",
    "ribeirao das neves": "Belo Horizonte",
    "sabara": "Belo Horizonte",
    "santa luzia": "Belo Horizonte",
    "vespasiano": "Belo Horizonte",
  },
  PE: {
    "camaragibe": "Recife",
    "jaboatao dos guararapes": "Recife",
    "olinda": "Recife",
    "paulista": "Recife",
  },
  PR: {
    "almirante tamandare": "Curitiba",
    "araucaria": "Curitiba",
    "campina grande do sul": "Curitiba",
    "campo largo": "Curitiba",
    "colombo": "Curitiba",
    "fazenda rio grande": "Curitiba",
    "mandirituba": "Curitiba",
    "pinhais": "Curitiba",
    "piraquara": "Curitiba",
    "sao jose dos pinhais": "Curitiba",
  },
  RJ: {
    "belford roxo": "Rio de Janeiro",
    "duque de caxias": "Rio de Janeiro",
    "itaborai": "Niterói",
    "mage": "Rio de Janeiro",
    "nilopolis": "Rio de Janeiro",
    "sao goncalo": "Niterói",
    "sao joao de meriti": "Rio de Janeiro",
  },
  RS: {
    "alvorada": "Porto Alegre",
    "cachoeirinha": "Porto Alegre",
    "canoas": "Porto Alegre",
    "esteio": "Porto Alegre",
    "gravatai": "Porto Alegre",
    "sapucaia do sul": "Porto Alegre",
    "viamao": "Porto Alegre",
  },
  SC: {
    "biguacu": "Florianópolis",
    "palhoca": "Florianópolis",
    "sao jose": "Florianópolis",
  },
  SP: {
    "carapicuiba": "São Paulo",
    "cotia": "São Paulo",
    "embu das artes": "São Paulo",
    "hortolandia": "Campinas",
    "indaiatuba": "Campinas",
    "itapevi": "São Paulo",
    "jundiai": "Campinas",
    "maua": "Santo André",
    "mogi das cruzes": "São Paulo",
    "osasco": "São Paulo",
    "sumare": "Campinas",
    "suzano": "São Paulo",
    "taboao da serra": "São Paulo",
    "valinhos": "Campinas",
    "vinhedo": "Campinas",
  },
}

export const passportOfficialByUf = {
  AC: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/acre",
  AL: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/alagoas",
  AM: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/amazonas",
  AP: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/amapa",
  BA: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/bahia/superintendencia-regional-na-bahia",
  CE: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/ceara",
  DF: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/distrito-federal",
  ES: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/espirito-santo",
  GO: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/goias",
  MA: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/maranhao",
  MG: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/minas-gerais",
  MS: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/mato-grosso-do-sul",
  MT: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/mato-grosso",
  PA: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/para",
  PB: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/paraiba",
  PE: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/pernambuco/superintendencia-regional-em-pernambuco",
  PI: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/piaui",
  PR: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/parana",
  RJ: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/rio-de-janeiro",
  RN: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/rio-grande-do-norte",
  RO: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/rondonia",
  RR: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/roraima",
  RS: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/rio-grande-do-sul",
  SC: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/santa-catarina/superintendencia-regional-em-santa-catarina",
  SE: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/sergipe",
  SP: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/sao-paulo",
  TO: "https://www.gov.br/pf/pt-br/acesso-a-informacao/institucional/quem-e-quem/superintendencias-e-delegacias/tocantins",
}

function postsInUf(uf) {
  return passportPostsByUf[String(uf || '').toUpperCase()] || []
}

function findPostInCity(posts, cityName) {
  const key = normalizeCity(cityName)
  if (!key) return null
  return posts.find((post) => normalizeCity(post.city) === key) || null
}

/**
 * Resolve o posto recomendado para a cidade/UF do usuário.
 * @returns {{ post: object, uf: string, match: 'exact'|'nearby'|'hub'|'first', note: string, alternatives: object[], officialUrl: string } | null}
 */
export function getPassportPostForCity(city, uf) {
  const code = String(uf || '').toUpperCase()
  const posts = postsInUf(code)
  if (!posts.length) return null

  const cityKey = normalizeCity(city)
  const officialUrl =
    passportOfficialByUf[code] ||
    'https://www.gov.br/pt-br/servicos/obter-passaporte-comum-para-brasileiro'

  function alternativesFor(chosen) {
    const sameCity = posts.filter(
      (p) => p !== chosen && normalizeCity(p.city) === normalizeCity(chosen.city),
    )
    const others = posts.filter(
      (p) => p !== chosen && normalizeCity(p.city) !== normalizeCity(chosen.city),
    )
    return [...sameCity, ...others].slice(0, 3)
  }

  const exact = findPostInCity(posts, city)
  if (exact) {
    return {
      post: exact,
      uf: code,
      match: 'exact',
      note: `Há posto de passaporte em ${exact.city}. Agende e retire neste mesmo local.`,
      alternatives: alternativesFor(exact),
      officialUrl,
    }
  }

  const nearbyName = nearbyHubByUf[code]?.[cityKey]
  const nearby = nearbyName ? findPostInCity(posts, nearbyName) : null
  if (nearby) {
    const place = String(city || "").trim() || "sua cidade"
    return {
      post: nearby,
      uf: code,
      match: 'nearby',
      note: `${place} não tem posto próprio. O mais próximo recomendado é ${nearby.city}.`,
      alternatives: alternativesFor(nearby),
      officialUrl,
    }
  }

  const hubName = passportHubByUf[code]
  const hub = findPostInCity(posts, hubName) || posts[0]
  const alternatives = alternativesFor(hub)
  const place = String(city || "").trim() || "sua cidade"
  const isHub = normalizeCity(hub.city) === normalizeCity(hubName)
  return {
    post: hub,
    uf: code,
    match: isHub ? 'hub' : 'first',
    note: `${place} não tem posto próprio. Use o posto de ${hub.city} (${code}) e confirme no agendamento da PF.`,
    alternatives,
    officialUrl,
  }
}
