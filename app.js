/* Diário de Bordo – Masters Engenharia · versão de apresentação
   Modo atual: DEMONSTRAÇÃO (dados fictícios no navegador, isolados do sistema oficial).
   A camada "DB" concentra todas as leituras/escritas para ser trocada pelo Supabase (ver supabase/migrations). */
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));
const npl = v => String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const pad = n => String(n).padStart(2, '0');
const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDay(new Date());
const fd = d => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || ''); };
const fdt = iso => { if (!iso) return ''; const d = new Date(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const nf = (n, d = 0) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const brl = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const brl0 = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const pbr = v => { v = String(v ?? '').replace(/R\$|\s/g, ''); if (v === '') return NaN; if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); return /^-?(\d+\.?\d*|\.\d+)$/.test(v) ? Number(v) : NaN; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } }, del(k) { try { localStorage.removeItem(k); } catch { } } };

/* ───────────── Ícones ───────────── */
const IC = {
  gauge: '<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  fuel: '<path d="M3 22h12"/><path d="M4 9h10"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="M18 2l4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="M18 14l4 4-4 4"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
};
const ico = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ───────────── Base de demonstração ───────────── */
const DEMO_KEY = 'dbm-demo-v1';
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seedDemo() {
  const R = rng(1420);
  const users = [
    { id: 'u-masters', usuario: 'MASTERS', nome: 'Administração Masters', papel: 'admin', ativo: true },
    { id: 'u-ronan', usuario: 'RONAN', nome: 'Ronan', papel: 'admin', opera_veiculos: true, ativo: true },
    { id: 'u-eccleston', usuario: 'ECCLESTON', nome: 'Eccleston Brito', papel: 'func', ativo: true },
    { id: 'u-valdinei', usuario: 'VALDINEI', nome: 'Valdinei Teixeira', papel: 'func', ativo: true },
  ];
  const vehicles = [
    { id: 'v-mobi', nome: 'Fiat Mobi', modelo: 'Mobi Like 1.0', placa: 'TYD5C39', responsavel: 'u-ronan', km_inicial: 18240, km_troca_oleo: 22000, data_troca_oleo: '', ativo: true, autorizados: ['u-ronan', 'u-valdinei'] },
    { id: 'v-hr', nome: 'Hyundai HR', modelo: 'HR 2.5 Diesel', placa: 'QZH-4A95', responsavel: 'u-eccleston', km_inicial: 96410, km_troca_oleo: 100000, data_troca_oleo: '', ativo: true, autorizados: ['u-eccleston', 'u-ronan'] },
    { id: 'v-s10', nome: 'S10 High Country', modelo: 'S10 2.8 Diesel 4x4', placa: 'QZY-5H82', responsavel: 'u-valdinei', km_inicial: 54880, km_troca_oleo: 58500, data_troca_oleo: '', ativo: true, autorizados: ['u-valdinei'] },
  ];
  const destinos = ['Sede → Obra Residencial Alfa (demo)', 'Sede → Fornecedor de aço (demo)', 'Obra Beta → Sede (demo)', 'Sede → Cliente Gama (demo)', 'Sede → Cartório / bancos (demo)', 'Obra Delta → Depósito (demo)', 'Sede → Vistoria técnica (demo)'];
  const fins = ['Visita técnica', 'Transporte de material', 'Reunião com cliente', 'Serviço administrativo', 'Fiscalização de obra'];
  const trips = [], fuelings = [];
  const start = addDays(new Date(), -44);
  for (const v of vehicles) {
    let km = v.km_inicial, sinceFuel = 0, n = 0;
    const user = users.find(u => u.id === v.responsavel);
    for (let d = 0; d < 44; d++) {
      const day = addDays(start, d); if (day.getDay() === 0) continue;
      const qt = R() < 0.25 ? 0 : (R() < 0.3 ? 2 : 1);
      for (let k = 0; k < qt; k++) {
        const dist = Math.round((v.id === 'v-mobi' ? 18 : 35) + R() * (v.id === 'v-mobi' ? 70 : 160));
        const h = 7 + k * 5 + Math.floor(R() * 3), m = Math.floor(R() * 4) * 15;
        let kmS = km;
        if (v.id === 'v-hr' && n === 17) kmS = km + 42; // inconsistência proposital (lacuna) para demonstrar o alerta
        const t = { id: uid(), vehicle_id: v.id, user_id: user.id, data: isoDay(day), hora_saida: `${pad(h)}:${pad(m)}`, hora_chegada: `${pad(h + 1 + Math.floor(dist / 70))}:${pad((m + 30) % 60)}`, km_saida: kmS, km_chegada: kmS + dist, origem_destino: destinos[Math.floor(R() * destinos.length)], motorista: user.nome, finalidade: fins[Math.floor(R() * fins.length)], visto: true, usuario_texto: user.usuario, origem: 'app', criado_em: day.toISOString() };
        trips.push(t); km = t.km_chegada; sinceFuel += dist; n++;
        if (sinceFuel > (v.id === 'v-mobi' ? 380 : 520)) {
          const diesel = v.id !== 'v-mobi', preco = diesel ? 6.19 + R() * .3 : 6.09 + R() * .35, litros = Math.round((sinceFuel / (v.id === 'v-mobi' ? 13.2 : v.id === 'v-hr' ? 8.4 : 9.6)) * 100) / 100;
          fuelings.push({ id: uid(), vehicle_id: v.id, user_id: user.id, trip_id: t.id, data: t.data, hora: t.hora_chegada, km: t.km_chegada, posto: ['Posto Avenida (demo)', 'Posto Rodovia (demo)', 'Posto Centro (demo)'][Math.floor(R() * 3)], combustivel: diesel ? 'Diesel' : 'Gasolina', litros, preco_litro: Math.round(preco * 1000) / 1000, total: Math.round(litros * preco * 100) / 100, modalidade: R() < .8 ? 'req' : 'func', obs: '', origem: 'app', criado_em: day.toISOString() });
          sinceFuel = 0;
        }
      }
    }
  }
  const now = new Date();
  const usage = [
    { id: uid(), vehicle_id: 'v-hr', user_id: 'u-eccleston', status: 'ativa', inicio: new Date(now.getTime() - 2.5 * 3600e3).toISOString(), fim: null, liberado_por: null, justificativa: '' },
    { id: uid(), vehicle_id: 'v-s10', user_id: 'u-valdinei', status: 'ativa', inicio: new Date(now.getTime() - 20 * 3600e3).toISOString(), fim: null, liberado_por: null, justificativa: '' },
    { id: uid(), vehicle_id: 'v-mobi', user_id: 'u-ronan', status: 'encerrada', inicio: addDays(now, -1).toISOString(), fim: new Date(now.getTime() - 18 * 3600e3).toISOString(), liberado_por: 'u-ronan', justificativa: '' },
  ];
  return { versao: 1, criado: now.toISOString(), users, vehicles, trips, fuelings, usage, audit: [{ id: uid(), em: now.toISOString(), user_id: 'sistema', acao: 'BASE_DEMO', entidade: 'sistema', entidade_id: '', detalhes: 'Base de demonstração criada com dados fictícios.' }] };
}

/* Tipo de propriedade do veículo (vehicles.tipo_propriedade). Particular = veículo do funcionário a serviço da Masters:
   cada viagem vale por si (reembolso de km), sem sequência de hodômetro. Sem valor gravado = empresa. */
const PROP = { empresa: 'Empresa', particular: 'Particular' };
const tipoProp = v => v?.tipo_propriedade === 'particular' ? 'particular' : 'empresa';
const particular = v => tipoProp(v) === 'particular';
const VALOR_KM = Number(window.DIARIO_CONFIG?.reembolsoPorKm) || 1.10; // R$ por km rodado em veículo particular (config.js)
const reembolso = (km, valor = VALOR_KM) => Math.round(km * valor * 100) / 100;
const kmDe = l => l.reduce((s, t) => s + t.km_chegada - t.km_saida, 0);

/* ───────────── Camada de dados (demo) ───────────── */
const DB = {
  d: null,
  load() { try { this.d = JSON.parse(store.get(DEMO_KEY)); } catch { this.d = null; } if (!this.d || this.d.versao !== 1) { this.d = seedDemo(); this.save(); } },
  save() { store.set(DEMO_KEY, JSON.stringify(this.d)); },
  reset() { this.d = seedDemo(); this.save(); },
  audit(acao, entidade, entidade_id, detalhes) { this.d.audit.unshift({ id: uid(), em: new Date().toISOString(), user_id: S.user?.id || 'sistema', acao, entidade, entidade_id: entidade_id || '', detalhes }); },
  user(id) { return this.d.users.find(u => u.id === id); },
  veh(id) { return this.d.vehicles.find(v => v.id === id); },
  activeUse(vid) { return this.d.usage.find(u => u.vehicle_id === vid && u.status === 'ativa'); },
  myUse() { return this.d.usage.find(u => u.user_id === S.user?.id && u.status === 'ativa'); },
  canSee(v) { return isAdmin() || v.responsavel === S.user.id || (v.autorizados || []).includes(S.user.id); },
  vehicles() { return this.d.vehicles.filter(v => !v.excluido_em && this.canSee(v)); },
  vativos() { return this.d.vehicles.filter(v => !v.excluido_em); },
  trips() { const ids = new Set(this.d.vehicles.filter(v => this.canSee(v)).map(v => v.id)); return this.d.trips.filter(t => ids.has(t.vehicle_id)); }, // inclui histórico de veículo excluído
  fuelings() { const ids = new Set(this.d.vehicles.filter(v => this.canSee(v)).map(v => v.id)); return this.d.fuelings.filter(t => ids.has(t.vehicle_id)); },
  canEdit(r) { return isAdmin() || r.user_id === S.user?.id; },
  arquivar(lista, id, motivo, entidade, rotulo) { // exclusão lógica: o registro sai das telas e indicadores, mas fica guardado com quem, quando e por quê
    const i = this.d[lista].findIndex(x => x.id === id), r = this.d[lista][i];
    if (!r || !this.canEdit(r)) throw Error('Você só pode excluir os seus próprios registros.');
    this.d[lista].splice(i, 1); (this.d.lixeira ||= []).push({ lista, ...r, excluido_em: new Date().toISOString(), excluido_por: S.user.id, motivo_exclusao: motivo || '' });
    this.audit('EXCLUSAO', entidade, id, `${rotulo}. Dados anteriores: ${JSON.stringify(r)}${motivo ? `. Justificativa: ${motivo}` : ''}`); this.save();
  },
  /* Envios de reembolso (veículos particulares): { id, vehicle_id, valor_km, viagens, km, total, data_ini, data_fim, criado_em, criado_por, desfeito_em, trip_ids } */
  envios() { return this.d.reembolsos || []; },
  envioDe(t) { // envio ativo da viagem; índice refeito só quando a lista muda
    const L = this.envios(); if (this._envL !== L) { this._envL = L; this._envM = new Map(L.filter(e => !e.desfeito_em).flatMap(e => e.trip_ids.map(i => [i, e]))); }
    return this._envM.get(t.id);
  },
  pendente(t) { return particular(this.veh(t.vehicle_id)) && !this.envioDe(t); },
  enviarReembolso(vid, T) {
    if (!isAdmin()) throw Error('Somente administradores enviam para reembolso.');
    if (!T.length || T.some(t => t.vehicle_id !== vid || !this.pendente(t))) throw Error('Há viagem já enviada para reembolso. Atualize e tente de novo.');
    const D = T.map(t => t.data).sort(), km = kmDe(T), e = { id: uid(), vehicle_id: vid, valor_km: VALOR_KM, viagens: T.length, km, total: reembolso(km), data_ini: D[0], data_fim: D[D.length - 1], criado_em: new Date().toISOString(), criado_por: S.user.id, desfeito_em: null, trip_ids: T.map(t => t.id) };
    this.d.reembolsos = [e, ...this.envios()]; this.audit('ENVIO_REEMBOLSO', 'reembolso', e.id, `${this.veh(vid).placa}: ${e.viagens} viagens, ${km} km, ${brl(e.total)}.`); this.save(); return e.id;
  },
  desfazerReembolso(id) {
    if (!isAdmin()) throw Error('Somente administradores desfazem um envio.');
    this.d.reembolsos = this.envios().map(e => e.id === id ? { ...e, desfeito_em: new Date().toISOString(), desfeito_por: S.user.id } : e); this.audit('DESFAZER_REEMBOLSO', 'reembolso', id, 'Viagens voltaram para pendentes.'); this.save();
  },
  travaEnviada(t) { if (t && this.envioDe(t)) throw Error('Esta viagem já foi enviada para reembolso. Desfaça o envio em Relatórios antes de mudar data ou km, ou de excluir.'); },
  editTrip(id, p) {
    const t = this.d.trips.find(x => x.id === id); if (!t || !this.canEdit(t)) throw Error('Você só pode editar os seus próprios registros.');
    if (p.data !== t.data || p.km_saida !== t.km_saida || p.km_chegada !== t.km_chegada) this.travaEnviada(t);
    const antes = JSON.stringify(t); Object.assign(t, p); this.audit('EDITAR_VIAGEM', 'viagem', id, `Antes: ${antes}`); this.save();
  },
  editFuel(id, p) {
    const a = this.d.fuelings.find(x => x.id === id); if (!a || !this.canEdit(a)) throw Error('Você só pode editar os seus próprios registros.');
    const antes = JSON.stringify(a); Object.assign(a, p); this.audit('EDITAR_ABASTECIMENTO', 'abastecimento', id, `Antes: ${antes}`); this.save();
  },
  delTrip(id, motivo) { const t = this.d.trips.find(x => x.id === id); this.travaEnviada(t); this.arquivar('trips', id, motivo, 'viagem', `Viagem ${t ? fd(t.data) + ' ' + t.origem_destino : id} excluída`); },
  delFuel(id, motivo) { const a = this.d.fuelings.find(x => x.id === id); this.arquivar('fuelings', id, motivo, 'abastecimento', `Abastecimento ${a ? fd(a.data) + ' ' + brl(a.total) : id} excluído`); },
  delVehicle(id, motivo) {
    if (!isAdmin()) throw Error('Somente administradores excluem veículos.');
    if (!String(motivo || '').trim()) throw Error('Informe a justificativa para excluir o veículo.');
    if (this.activeUse(id)) throw Error('Libere o veículo antes de excluí-lo.');
    const v = this.veh(id); Object.assign(v, { excluido_em: new Date().toISOString(), excluido_por: S.user.id, motivo_exclusao: motivo, ativo: false, responsavel: null, autorizados: [] });
    this.audit('EXCLUSAO', 'veiculo', id, `${v.nome} (${v.placa}) excluído; viagens e abastecimentos preservados. Justificativa: ${motivo}`); this.save();
  },
  delUser(id, motivo) {
    if (!isAdmin()) throw Error('Acesso restrito ao administrador.');
    const u = this.user(id); if (!u) throw Error('Usuário não encontrado.');
    if (id === S.user.id) throw Error('Você não pode excluir o seu próprio acesso.');
    if (!String(motivo || '').trim()) throw Error('Informe a justificativa para excluir o usuário.');
    if (u.papel === 'admin' && !this.d.users.some(x => x.id !== id && x.papel === 'admin' && x.ativo && !x.excluido_em)) throw Error('Não é possível remover o último administrador ativo.');
    if (this.d.usage.some(x => x.user_id === id && x.status === 'ativa')) throw Error('Este usuário está com um veículo. Libere o veículo antes de excluí-lo.');
    Object.assign(u, { ativo: false, excluido_em: new Date().toISOString(), motivo_exclusao: motivo });
    this.d.vehicles.forEach(v => { if (v.responsavel === id) v.responsavel = null; v.autorizados = (v.autorizados || []).filter(x => x !== id); });
    this.audit('EXCLUSAO', 'usuario', id, `${u.nome} (${u.usuario}) excluído; registros preservados. Justificativa: ${motivo}`); this.save();
  },

  /* Última km válida: maior km de chegada de TODAS as viagens do veículo (qualquer usuário). Nunca retrocede. */
  lastKm(vid) {
    const v = this.veh(vid); let best = null;
    for (const t of this.d.trips) if (t.vehicle_id === vid && (!best || t.km_chegada > best.km_chegada)) best = t;
    if (!best || best.km_chegada < (v?.km_inicial || 0)) return { km: v?.km_inicial ?? null, fonte: 'cadastro do veículo', trip: null };
    return { km: best.km_chegada, fonte: `viagem de ${fd(best.data)} · ${this.user(best.user_id)?.nome || best.usuario_texto || 'importação'}`, trip: best };
  },
  ordered(vid) { return this.d.trips.filter(t => t.vehicle_id === vid).sort((a, b) => (a.data + (a.hora_saida || '') + a.criado_em).localeCompare(b.data + (b.hora_saida || '') + b.criado_em)); },
  inconsistencies(vid) { // só veículos da empresa: no particular, o uso fora do serviço entre viagens é esperado
    if (particular(this.veh(vid))) return [];
    const out = [], L = this.ordered(vid);
    for (let i = 1; i < L.length; i++) if (L[i].km_saida !== L[i - 1].km_chegada) out.push({ trip: L[i], prev: L[i - 1], diff: L[i].km_saida - L[i - 1].km_chegada });
    return out;
  },
  /* Abastecimento de veículo da empresa com km fora da sequência das viagens (antes/depois do horário dele). Só sinaliza. */
  fuelInconsistencies(vid) {
    const out = new Map(); if (particular(this.veh(vid))) return out;
    const hm = h => String(h || '').slice(0, 5), L = this.ordered(vid).filter(t => t.hora_saida);
    for (const a of this.d.fuelings) {
      if (a.vehicle_id !== vid || a.km == null || !a.hora) continue;
      const em = a.data + hm(a.hora); let min = null, max = null;
      for (const t of L) {
        if (t.data + hm(t.hora_saida) <= em) { const fim = t.hora_chegada && hm(t.hora_chegada) >= hm(t.hora_saida) && t.data + hm(t.hora_chegada) <= em; min = fim ? t.km_chegada : t.km_saida; }
        else { max = t.km_saida; break; }
      }
      if (min != null && a.km < min) out.set(a.id, `Abaixo da viagem anterior (${nf(min)} km)`);
      else if (max != null && a.km > max) out.set(a.id, `Acima da viagem seguinte (${nf(max)} km)`);
    }
    return out;
  },

  assumir(vid) {
    if (!podeOperar()) throw Error('Esta conta é exclusivamente administrativa e não assume veículos.');
    const v = this.veh(vid); if (!v || !this.canSee(v)) throw Error('Você não está autorizado a usar este veículo.');
    if (this.activeUse(vid)) throw Error('Este veículo já está em uso por outra pessoa.');
    if (this.myUse()) throw Error('Você já está com um veículo. Libere-o antes de assumir outro.');
    const u = { id: uid(), vehicle_id: vid, user_id: S.user.id, status: 'ativa', inicio: new Date().toISOString(), fim: null, liberado_por: null, justificativa: '' };
    this.d.usage.push(u); this.audit('ASSUMIR_VEICULO', 'veiculo', vid, `${S.user.nome} assumiu ${v.nome} (${v.placa}).`); this.save();
  },
  liberar(vid, just) {
    const u = this.activeUse(vid); if (!u) throw Error('O veículo já está disponível.');
    const adminRel = u.user_id !== S.user.id;
    if (adminRel && !isAdmin()) throw Error('Somente quem está com o veículo ou o administrador pode liberá-lo.');
    if (adminRel && !String(just || '').trim()) throw Error('Liberação administrativa exige justificativa.');
    Object.assign(u, { status: 'encerrada', fim: new Date().toISOString(), liberado_por: S.user.id, justificativa: just || '' });
    const v = this.veh(vid);
    this.audit(adminRel ? 'LIBERACAO_ADMIN' : 'LIBERAR_VEICULO', 'veiculo', vid, adminRel ? `Liberação administrativa de ${v.nome} (estava com ${this.user(u.user_id)?.nome}). Justificativa: ${just}` : `${S.user.nome} liberou ${v.nome}.`);
    this.save();
  },
  addTrip(t) {
    if (this.d.trips.some(x => x.id === t.id)) return 'repetido'; // idempotência: mesmo formulário enviado de novo
    const use = this.myUse(); if (!podeOperar() || !use || use.vehicle_id !== t.vehicle_id) throw Error('Assuma o veículo antes de registrar a viagem.');
    const lk = this.lastKm(t.vehicle_id).km ?? 0;
    if (!particular(this.veh(t.vehicle_id)) && t.km_saida < lk) throw Error(`KM de saída (${nf(t.km_saida)}) menor que a última km registrada (${nf(lk)}).`);
    if (t.km_chegada < t.km_saida) throw Error('KM de chegada não pode ser menor que a KM de saída.');
    this.d.trips.push(t); this.audit('NOVA_VIAGEM', 'viagem', t.id, `${this.veh(t.vehicle_id).placa}: ${nf(t.km_saida)} → ${nf(t.km_chegada)} km (${t.origem_destino}).`); this.save(); return 'ok';
  },
  addFuel(f) {
    if (this.d.fuelings.some(x => x.id === f.id)) return 'repetido';
    const use = this.myUse(); if (!podeOperar() || !use || use.vehicle_id !== f.vehicle_id) throw Error('Assuma o veículo antes de registrar o abastecimento.');
    const dup = this.d.fuelings.find(x => x.vehicle_id === f.vehicle_id && x.data === f.data && x.hora === f.hora && Math.abs(x.total - f.total) < .005);
    if (dup) throw Error('Já existe um abastecimento deste veículo com a mesma data, horário e valor. Registro não duplicado.');
    this.d.fuelings.push(f); this.audit('NOVO_ABASTECIMENTO', 'abastecimento', f.id, `${this.veh(f.vehicle_id).placa}: ${nf(f.litros, 2)} L · ${brl(f.total)}.`); this.save(); return 'ok';
  },
  saveVehicle(v) {
    if (!isAdmin()) throw Error('Somente o administrador cadastra veículos.');
    if (!v.nome.trim() || !npl(v.placa)) throw Error('Informe identificação e placa.');
    if (this.d.vehicles.some(x => x.id !== v.id && npl(x.placa) === npl(v.placa))) throw Error('Já existe um veículo com esta placa.');
    if (v.responsavel && !operador(this.user(v.responsavel))) throw Error('Conta exclusivamente administrativa não pode ser responsável por veículo.');
    const old = this.veh(v.id), tp = old && tipoProp(old) !== tipoProp(v) ? ` Tipo de propriedade: ${PROP[tipoProp(old)]} → ${PROP[tipoProp(v)]}.` : '';
    if (old) { Object.assign(old, v); this.audit('EDITAR_VEICULO', 'veiculo', v.id, `${v.nome} (${v.placa}) atualizado.${tp}`); }
    else { this.d.vehicles.push({ ...v, id: uid(), autorizados: v.responsavel ? [v.responsavel] : [], ativo: true }); this.audit('NOVO_VEICULO', 'veiculo', '', `${v.nome} (${v.placa}) cadastrado.`); }
    this.save();
  },
  alocar(vid, resp, autorizados) {
    if (!isAdmin()) throw Error('Acesso restrito ao administrador.');
    const v = this.veh(vid);
    if (resp && !operador(this.user(resp))) throw Error('Conta exclusivamente administrativa não pode ser responsável por veículo.');
    const before = `${this.user(v.responsavel)?.nome || 'sem responsável'}`;
    v.responsavel = resp || null; v.autorizados = [...new Set(autorizados.filter(id => operador(this.user(id))))];
    this.audit('ALOCACAO', 'veiculo', vid, `${v.nome}: responsável ${before} → ${this.user(resp)?.nome || 'sem responsável'}; autorizados: ${v.autorizados.map(id => this.user(id)?.nome).join(', ') || 'nenhum'}.`);
    this.save();
  },
  saveUser(u) {
    if (!isAdmin()) throw Error('Acesso restrito ao administrador.');
    const usuario = npl(u.usuario); if (!usuario || !u.nome.trim()) throw Error('Informe usuário e nome.');
    if (usuario === 'MASTERS' && u.id !== 'u-masters') throw Error('MASTERS é o único administrador e já existe.');
    if (this.d.users.some(x => x.id !== u.id && x.usuario === usuario)) throw Error('Este usuário já existe.');
    const old = this.user(u.id);
    if (old) { Object.assign(old, { nome: u.nome, ativo: u.ativo }, u.opera_veiculos !== undefined ? { opera_veiculos: u.opera_veiculos } : {}); this.audit('EDITAR_USUARIO', 'usuario', u.id, `${u.nome}: ${u.ativo ? 'ativo' : 'inativo'}.`); }
    else { this.d.users.push({ id: uid(), usuario, nome: u.nome.trim(), papel: 'func', ativo: true }); this.audit('NOVO_USUARIO', 'usuario', '', `${u.nome} (${usuario}) cadastrado.`); }
    this.save();
  },
};

/* ───────────── Estado e sessão ───────────── */
const S = { user: null, route: 'painel', charts: [], regFilter: '', relTab: 'viagens', rel: { ini: isoDay(addDays(new Date(), -29)), fim: today(), vid: '', uid: '', prop: '', reemb: null, envios: null }, importPreview: null, cadTab: 'veiculos' };
const APP_VERSAO = '20261230-1910';
const isAdmin = () => S.user?.papel === 'admin';
const podeOperar = () => !!S.user && (S.user.papel !== 'admin' || !!S.user.opera_veiculos); // funcionário ou administrador que também opera (RONAN)
const operador = u => u && u.ativo !== false && !u.excluido_em && (u.papel !== 'admin' || u.opera_veiculos); // pode ser responsável/autorizado
const autorizadoEm = v => v.responsavel === S.user?.id || (v.autorizados || []).includes(S.user?.id);
const SESSION_KEY = 'dbm-demo-session';

const ROUTES = [
  { id: 'painel', label: 'Diário de Bordo', sub: 'Visão geral', icon: 'gauge', render: rPainel },
  { id: 'registro', label: 'Registro', sub: 'Viagens', icon: 'route', render: rRegistro },
  { id: 'cadastros', label: 'Cadastros', sub: 'Veículos', icon: 'car', render: rCadastros },
  { id: 'abastecimento', label: 'Abastecimento', sub: 'Combustível', icon: 'fuel', render: rAbastecimento },
  { id: 'relatorios', label: 'Relatórios', sub: 'Consultas e exportação', icon: 'chart', render: rRelatorios },
  { id: 'usuarios', label: 'Usuários', sub: 'Acessos', icon: 'users', render: rUsuarios, admin: true },
  { id: 'liberacoes', label: 'Liberações', sub: 'Administração', icon: 'key', render: rLiberacoes, admin: true },
  { id: 'alocacao', label: 'Alocação de veículos', sub: 'Administração', icon: 'shuffle', render: rAlocacao, admin: true },
  { id: 'importacao', label: 'Importação', sub: 'Layout do sistema anterior', icon: 'upload', render: rImportacao, admin: true },
  { id: 'acessos', label: 'Recuperação de senha', sub: 'Códigos de recuperação', icon: 'key', render: rAcessos, admin: true },
  { id: 'auditoria', label: 'Auditoria', sub: 'Histórico de operações', icon: 'shield', render: rAuditoria, admin: true },
];

function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toast').append(t); setTimeout(() => t.remove(), 3800); }
function dialog(html, onReady) { const d = $('#dlg'); d.innerHTML = html; onReady?.(d); d.showModal(); return d; }
const closeDlg = () => $('#dlg').close();

/* ───────────── Login ───────────── */
function renderLogin() {
  $('#root').innerHTML = `
  <div class="login">
    <section class="login-art"><canvas id="routes" aria-hidden="true"></canvas>
      <div><span class="logo-chip"><img src="assets/logo-masters.svg" alt="Master's Engenharia"></span></div>
      <div style="display:grid;gap:14px">
        <h1>Diário de Bordo da frota Masters</h1>
        <p>Viagens, quilometragem, abastecimentos e uso de veículos em um só lugar, com a última quilometragem sempre recuperada do banco e histórico auditado.</p>
      </div>
      <p class="mono" style="font-size:12px;color:#7F93B8">${window.CLOUD ? "Sistema oficial" : "Versão de apresentação"} · ${fd(today())}</p>
    </section>
    <section class="login-form">
      <form id="lf" autocomplete="on">
        <div><h2 style="font-size:22px">Entrar</h2>${window.CLOUD ? '' : '<p class="muted" style="margin:4px 0 0">Ambiente de demonstração. Use um dos perfis abaixo com a senha <b class="mono">demo</b>.</p>'}</div>
        ${window.CLOUD ? '' : `<div class="demo-users">${DB.d.users.filter(u => u.ativo).map(u => `<button type="button" data-u="${esc(u.usuario)}">${esc(u.usuario)}${u.papel === 'admin' ? ' · admin' : ''}</button>`).join('')}</div>`}
        <label class="fld">Usuário<input id="l-user" autocomplete="username" autocapitalize="characters" placeholder="Ex.: RONAN"></label>
        <label class="fld">Senha<input id="l-pass" type="password" autocomplete="current-password" placeholder="${window.CLOUD ? 'Sua senha' : 'demo'}"></label>
        <div id="l-err"></div>
        <button class="btn" style="justify-content:center">Entrar</button>
        <button type="button" class="lnk-rec" id="l-rec">Esqueci minha senha</button>
        ${window.CLOUD ? '' : '<p class="muted" style="font-size:12px;margin:0">Na versão oficial, o acesso será pelo Supabase Auth, com sessão persistente entre aberturas do aplicativo.</p>'}
      </form>
    </section>
  </div>`;
  $$('.demo-users button').forEach(b => b.onclick = () => { $('#l-user').value = b.dataset.u; $('#l-pass').value = 'demo'; $('#l-pass').focus(); });
  $('#l-rec').onclick = () => window.CLOUD ? telaRecuperar() : ($('#l-err').innerHTML = '<div class="msg info">A recuperação de acesso funciona somente no sistema oficial. Na demonstração, a senha de todos os perfis é "demo".</div>');
  if (S.loginMsg) { $('#l-err').innerHTML = `<div class="msg ok">${esc(S.loginMsg)}</div>`; S.loginMsg = null; }
  if (window.CLOUD) CLOUD.temAdmin().then(tem => { if (!tem) primeiroAcesso(); });
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    if (window.CLOUD) { const bt = $('#lf button.btn'); bt.disabled = true; try { await CLOUD.login($('#l-user').value, $('#l-pass').value); location.hash = 'painel'; renderShell(); } catch (x) { bt.disabled = false; $('#l-err').innerHTML = `<div class="msg err">${ico('alert')}${esc(x.message)}</div>`; } return; }
    const u = DB.d.users.find(x => x.usuario === npl($('#l-user').value) && x.ativo);
    if (!u || $('#l-pass').value !== 'demo') { $('#l-err').innerHTML = `<div class="msg err">${ico('alert')}Usuário ou senha incorretos. Na demonstração a senha é "demo".</div>`; return; }
    S.user = u; store.set(SESSION_KEY, u.id); DB.audit('LOGIN', 'usuario', u.id, `${u.nome} entrou (demonstração).`); DB.save();
    location.hash = 'painel'; renderShell();
  };
  drawRoutes();
}
function telaRecuperar() {
  $('#lf').innerHTML = `<div><h2 style="font-size:22px">Esqueci minha senha</h2></div>
    <div class="msg info">${ico('key')}<span>Peça ao administrador (MASTERS ou RONAN) um <b>código de recuperação</b>. Ele é entregue pessoalmente ou pelo canal que a empresa já usa, vale por 2 horas e só funciona uma vez.</span></div>
    <fieldset class="rec"><legend>Já tenho o código</legend>
      <label class="fld">Usuário<input id="c-us" autocapitalize="characters" autocomplete="username" placeholder="Ex.: ECCLESTON"></label>
      <label class="fld">Código de recuperação<input id="c-cod" autocapitalize="characters" autocomplete="one-time-code" placeholder="XXXX-XXXX" maxlength="9"></label>
      <label class="fld">Nova senha<input id="c-s1" type="password" autocomplete="new-password"></label>
      <label class="fld">Confirme a nova senha<input id="c-s2" type="password" autocomplete="new-password"></label>
      <div id="r-msg1"></div><button type="button" class="btn" id="c-env" style="justify-content:center">Salvar nova senha</button></fieldset>
    <fieldset class="rec"><legend>Ainda não tenho o código</legend>
      <p class="muted" style="margin:0;font-size:13px">Envie um pedido ao administrador. Ele confirma quem é você antes de gerar o código.</p>
      <label class="fld">Usuário<input id="h-us" autocapitalize="characters" autocomplete="username"></label>
      <label class="fld">Nome completo<input id="h-nm" autocomplete="name"></label>
      <label class="fld">Telefone ou contato para retorno<input id="h-ct" autocomplete="tel" inputmode="tel"></label>
      <div id="r-msg2"></div><button type="button" class="btn sec" id="h-env" style="justify-content:center">Pedir código ao administrador</button></fieldset>
    <button type="button" class="lnk-rec" id="r-volta">← Voltar para entrar</button>`;
  $('#lf').onsubmit = e => e.preventDefault();
  $('#r-volta').onclick = renderLogin;
  $('#c-env').onclick = async () => {
    const bt = $('#c-env'), box = $('#r-msg1'), s1 = $('#c-s1').value;
    if (!$('#c-us').value.trim() || !$('#c-cod').value.trim()) { box.innerHTML = '<div class="msg err">Informe o usuário e o código.</div>'; return; }
    if (s1.length < 6) { box.innerHTML = '<div class="msg err">A senha precisa ter pelo menos 6 caracteres.</div>'; return; }
    if (s1 !== $('#c-s2').value) { box.innerHTML = '<div class="msg err">As senhas não conferem.</div>'; return; }
    bt.disabled = true;
    try { const us = $('#c-us').value.trim().toUpperCase(), r = await CLOUD.usarCodigo(us, $('#c-cod').value, s1); S.loginMsg = r.mensagem; renderLogin(); if ($('#l-user')) $('#l-user').value = us; }
    catch (x) { bt.disabled = false; box.innerHTML = `<div class="msg err">${esc(x.message)}</div>`; }
  };
  $('#h-env').onclick = async () => { const bt = $('#h-env'); bt.disabled = true; try { const r = await CLOUD.pedirAjuda({ usuario: $('#h-us').value, nome: $('#h-nm').value, contato: $('#h-ct').value }); $('#r-msg2').innerHTML = `<div class="msg ok">${esc(r.mensagem)}</div>`; } catch (x) { bt.disabled = false; $('#r-msg2').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
}
function trocaObrigatoria() {
  dialog(`<form id="to"><div class="dh"><h2>Crie uma nova senha</h2></div><div class="dialog-body">
    <p style="margin:0">Você entrou com uma senha temporária. Para continuar, crie a sua senha pessoal.</p>
    <label class="fld">Nova senha<input id="to1" type="password" autocomplete="new-password"></label><label class="fld">Repita a senha<input id="to2" type="password" autocomplete="new-password"></label><div id="to-err"></div></div>
    <div class="dialog-foot"><button class="btn">Salvar e continuar</button></div></form>`, d => {
    d.oncancel = e => e.preventDefault();
    $('#to', d).onsubmit = async e => { e.preventDefault(); if ($('#to1').value !== $('#to2').value) { $('#to-err').innerHTML = '<div class="msg err">As senhas não conferem.</div>'; return; } try { await CLOUD.minhaSenha($('#to1').value); d.oncancel = null; closeDlg(); toast('Senha criada.'); } catch (x) { $('#to-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
  });
}
function primeiroAcesso() {
  $('#lf').innerHTML = `<div><h2 style="font-size:22px">Primeiro acesso</h2><p class="muted" style="margin:4px 0 0">Defina a senha do administrador <b>MASTERS</b>. Use o código de configuração informado na implantação. Esta tela só aparece enquanto o administrador não existir.</p></div>
    <label class="fld">Código de configuração<input id="p-cod" autocomplete="off" autocapitalize="characters"></label>
    <label class="fld">Nova senha do MASTERS<input id="p-s1" type="password" autocomplete="new-password"></label>
    <label class="fld">Repita a senha<input id="p-s2" type="password" autocomplete="new-password"></label>
    <div id="l-err"></div><button class="btn" style="justify-content:center">Configurar e entrar</button>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const bt = $('#lf button.btn');
    if ($('#p-s1').value !== $('#p-s2').value) { $('#l-err').innerHTML = '<div class="msg err">As senhas não conferem.</div>'; return; }
    bt.disabled = true;
    try { await CLOUD.primeiroAcesso($('#p-cod').value, $('#p-s1').value); location.hash = 'painel'; renderShell(); }
    catch (x) { bt.disabled = false; $('#l-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; }
  };
}
function drawRoutes() {
  const c = $('#routes'); if (!c) return; const r = c.getBoundingClientRect(), dpr = devicePixelRatio || 1; c.width = r.width * dpr; c.height = r.height * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr); const R = rng(7);
  for (let i = 0; i < 14; i++) {
    x.beginPath(); let px = R() * r.width, py = r.height; x.moveTo(px, py);
    for (let s = 0; s < 6; s++) { px += (R() - .5) * 220; py -= r.height / 6; x.lineTo(px, py); }
    x.strokeStyle = i % 3 ? 'rgba(47,107,255,.35)' : 'rgba(23,195,220,.5)'; x.lineWidth = i % 3 ? 1 : 1.6; x.setLineDash(i % 2 ? [4, 6] : []); x.stroke();
    x.fillStyle = 'rgba(23,195,220,.8)'; x.beginPath(); x.arc(px, py, 2.2, 0, 7); x.fill();
  }
}

/* ───────────── Estrutura ───────────── */
function renderShell() {
  const collapsed = store.get('dbm-side') === '1';
  const navItem = r => `<a href="#${r.id}" data-r="${r.id}" title="${esc(r.label)}">${ico(r.icon)}<span class="lbl">${esc(r.label)}</span></a>`;
  const main = ROUTES.filter(r => !r.admin), adm = ROUTES.filter(r => r.admin);
  $('#root').innerHTML = `
  <div class="app ${collapsed ? 'collapsed' : ''}" id="app">
    <div class="scrim" id="scrim"></div>
    <aside class="side" aria-label="Menu principal">
      <div class="brand"><span class="logo-chip"><img class="wide" src="assets/logo-masters.svg" alt="Master's Engenharia"><img class="narrow" src="assets/symbol.svg" alt="Masters"></span></div>
      <div class="grp">Operação</div>${main.map(navItem).join('')}
      ${isAdmin() ? `<div class="grp">Administração</div>${adm.map(navItem).join('')}` : ''}
      <div class="foot">
        <div class="ver muted">Versão 20261230-1910</div>
        <div class="me"><span class="avatar">${esc(S.user.nome.split(' ').map(p => p[0]).slice(0, 2).join(''))}</span><span class="who"><b>${esc(S.user.nome)}</b><span>${isAdmin() ? (podeOperar() ? 'Administrador e operacional' : 'Administrador') : 'Funcionário'} · ${esc(S.user.usuario)}</span></span></div>
        ${window.CLOUD ? `<button class="lnk" id="mypass" title="Alterar minha senha">${ico('key')}<span class="lbl">Alterar minha senha</span></button>` : ''}
        <button class="lnk" id="collapse" title="Recolher menu">${ico('panel')}<span class="lbl">Recolher menu</span></button>
        <button class="lnk" id="reset" title="Restaurar base de demonstração" ${window.CLOUD ? 'hidden' : ''}>${ico('reset')}<span class="lbl">Restaurar demo</span></button>
        <button class="lnk" id="logout" title="Sair">${ico('logout')}<span class="lbl">Sair</span></button>
      </div>
    </aside>
    <div class="main">
      <div class="top"><button class="iconbtn" id="burger" aria-label="Abrir menu">${ico('menu')}</button>
        <div class="crumbs"><small id="t-sub"></small><h1 id="t-title"></h1></div><div class="grow"></div>
        ${window.CLOUD ? '' : '<span class="mode-pill" title="Dados fictícios, isolados do sistema oficial">Demonstração</span>'}</div>
      <main id="page" class="page"></main>
    </div>
    <nav class="bottom" aria-label="Navegação rápida">
      <a href="#painel" data-r="painel">${ico('gauge')}Visão geral</a><a href="#registro" data-r="registro">${ico('route')}Registro</a>
      <a href="#abastecimento" data-r="abastecimento">${ico('fuel')}Abastecer</a><button id="more">${ico('menu')}Menu</button>
    </nav>
  </div>`;
  const app = $('#app');
  $('#collapse').onclick = () => { app.classList.toggle('collapsed'); store.set('dbm-side', app.classList.contains('collapsed') ? '1' : '0'); };
  $('#burger').onclick = $('#more').onclick = () => app.classList.add('open');
  $('#mypass')?.addEventListener('click', () => dialog(`<form id="mp"><div class="dh"><h2>Alterar minha senha</h2></div><div class="dialog-body">
    <label class="fld">Nova senha<input id="mp1" type="password" autocomplete="new-password"></label><label class="fld">Repita a senha<input id="mp2" type="password" autocomplete="new-password"></label><div id="mp-err"></div></div>
    <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn">Salvar</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#mp', d).onsubmit = async e => { e.preventDefault(); if ($('#mp1').value !== $('#mp2').value) { $('#mp-err').innerHTML = '<div class="msg err">As senhas não conferem.</div>'; return; } try { await CLOUD.minhaSenha($('#mp1').value); closeDlg(); toast('Senha alterada.'); } catch (x) { $('#mp-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
  }));
  $('#scrim').onclick = () => app.classList.remove('open');
  $('#logout').onclick = async () => { DB.audit('LOGOUT', 'usuario', S.user.id, `${S.user.nome} saiu.`); DB.save(); if (window.CLOUD) await CLOUD.logout().catch(() => { }); S.user = null; store.del(SESSION_KEY); renderLogin(); };
  $('#reset').onclick = () => dialog(`<div class="dh"><h2>Restaurar base de demonstração?</h2></div><div class="dialog-body"><p>Todos os registros feitos nesta demonstração, neste navegador, serão substituídos pela base fictícia original. O sistema oficial não é afetado.</p></div><div class="dialog-foot"><button class="btn sec" id="c">Cancelar</button><button class="btn danger" id="o">Restaurar</button></div>`, d => { $('#c', d).onclick = closeDlg; $('#o', d).onclick = () => { DB.reset(); const u = DB.d.users.find(x => x.usuario === S.user.usuario); S.user = u; store.set(SESSION_KEY, u.id); closeDlg(); route(); toast('Base de demonstração restaurada.'); }; });
  route();
  if (S.user.trocar_senha) trocaObrigatoria();
}
function route() {
  if (!S.user) return renderLogin();
  let id = (location.hash || '#painel').slice(1);
  let r = ROUTES.find(x => x.id === id) || ROUTES[0];
  if (r.admin && !isAdmin()) r = ROUTES[0];
  S.route = r.id;
  $$('[data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === r.id));
  $('#app')?.classList.remove('open');
  $('#t-title').textContent = r.label; $('#t-sub').textContent = r.sub;
  S.charts.forEach(c => c.destroy()); S.charts = [];
  const p = $('#page'); p.style.animation = 'none'; p.offsetHeight; p.style.animation = '';
  if (S.selRota !== r.id) S.sel = null; S.selRota = r.id;
  p.innerHTML = r.render();
  r.after?.(); afterRender[r.id]?.();
  mostraSel(); // após salvar/excluir: atualiza a barra com o registro novo ou some se ele saiu da lista
}
const afterRender = {};
window.addEventListener('hashchange', () => S.user && route());

/* ───────────── Componentes ───────────── */
const pillProp = v => `<span class="pill ${particular(v) ? 'p-cyan' : 'p-mute'}">${PROP[tipoProp(v)]}</span>`;
const vehNome = v => `${esc(v.nome)} <span class="plate">${esc(v.placa)}</span>`;
const vehLabel = v => `${vehNome(v)}${particular(v) ? ' ' + pillProp(v) : ''}`;
function statusOf(v) {
  const u = DB.activeUse(v.id);
  if (!v.ativo) return { cls: 'p-mute', txt: 'Inativo', u };
  if (!u) return { cls: 'p-ok', txt: 'Disponível', u };
  const h = (Date.now() - new Date(u.inicio)) / 3600e3;
  return { cls: h > 12 ? 'p-warn' : 'p-info', txt: h > 12 ? `Em uso há ${Math.floor(h)} h` : 'Em uso', u };
}
function vehCard(v, actions = true) {
  const st = statusOf(v), lk = DB.lastKm(v.id), resp = DB.user(v.responsavel);
  let act = '';
  if (actions && podeOperar()) {
    if (st.u && st.u.user_id === S.user.id) act = `<button class="btn sm sec" data-rel="${v.id}">${ico('key')}Liberar veículo</button>`;
    else if (!st.u && !DB.myUse() && autorizadoEm(v) && v.ativo !== false) act = `<button class="btn sm" data-ass="${v.id}">${ico('check')}Assumir veículo</button>`;
  }
  return `<article class="veh">
    <div class="row"><div><b>${esc(v.nome)}</b><div class="muted" style="font-size:12px">${esc(v.modelo || '')}</div></div><span class="plate">${esc(v.placa)}</span></div>
    <div class="row"><span><span class="pill ${st.cls}">${st.txt}</span>${particular(v) ? ' ' + pillProp(v) : ''}</span><span class="km">${lk.km != null ? nf(lk.km) : '—'}<span class="muted" style="font:500 12px var(--f-body)"> km</span></span></div>
    <dl><dt>Responsável padrão</dt><dd>${esc(resp?.nome || '—')}</dd><dt>Com</dt><dd>${st.u ? esc(DB.user(st.u.user_id)?.nome) + ' · desde ' + fdt(st.u.inicio) : '—'}</dd></dl>
    ${act ? `<div class="bar">${act}</div>` : ''}
  </article>`;
}
function bindVehActions() {
  $$('[data-ass]').forEach(b => b.onclick = async () => { try { await DB.assumir(b.dataset.ass); toast('Veículo assumido. Você já pode registrar viagens e abastecimentos.'); route(); } catch (e) { toast(e.message); } });
  $$('[data-rel]').forEach(b => b.onclick = () => dialog(`<div class="dh"><h2>Liberar veículo?</h2></div><div class="dialog-body"><p>O veículo ficará disponível para outros funcionários autorizados.</p></div><div class="dialog-foot"><button class="btn sec" id="c">Cancelar</button><button class="btn" id="o">Liberar</button></div>`, d => { $('#c', d).onclick = closeDlg; $('#o', d).onclick = async () => { try { await DB.liberar(b.dataset.rel); closeDlg(); toast('Veículo liberado.'); route(); } catch (e) { toast(e.message); } }; }));
}
function table(cols, rows, empty = 'Nenhum registro encontrado.') {
  if (!rows.length) return `<div class="tw"><div class="empty">${empty}</div></div>`;
  return `<div class="tw"><table><thead><tr>${cols.map(c => `<th class="${c.n ? 'n' : ''}">${c.h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.__flag ? 'flag' : ''}${r.__sel ? ' selable' : ''}"${r.__sel ? ` data-sel="${r.__sel}" tabindex="0" aria-selected="false"` : ''}>${cols.map(c => `<td class="${c.n ? 'n' : ''}">${c.f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function mkChart(id, cfg) {
  if (!window.Chart) { $('#' + id).parentElement.innerHTML = '<div class="empty">Gráfico indisponível sem conexão.</div>'; return; }
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif'; Chart.defaults.color = css('--muted'); Chart.defaults.borderColor = css('--line');
  S.charts.push(new Chart($('#' + id), cfg));
}
const VCOL = ['#2F6BFF', '#17C3DC', '#7C8BA5', '#16A34A', '#D98A00', '#9B5CF6'];

/* ───────────── 1. Visão geral ───────────── */
function periodStats(ini, fim, vids) {
  const T = DB.trips().filter(t => t.data >= ini && t.data <= fim && (!vids || vids.includes(t.vehicle_id)));
  const A = DB.fuelings().filter(a => a.data >= ini && a.data <= fim && (!vids || vids.includes(a.vehicle_id)));
  const km = T.reduce((s, t) => s + (t.km_chegada - t.km_saida), 0), lit = A.reduce((s, a) => s + a.litros, 0), tot = A.reduce((s, a) => s + a.total, 0);
  return { T, A, km, lit, tot, kml: lit ? km / lit : null };
}
function attention() {
  const out = [];
  for (const v of DB.vehicles()) {
    const st = statusOf(v);
    if (st.u && st.cls === 'p-warn') out.push({ lvl: 'warn', t: `${v.nome} em uso há mais de 12 h`, d: `Com ${DB.user(st.u.user_id)?.nome} desde ${fdt(st.u.inicio)}. Verifique se precisa ser liberado.` });
    for (const i of DB.inconsistencies(v.id)) out.push({ lvl: 'crit', t: `Quilometragem divergente no ${v.nome}`, d: `Viagem de ${fd(i.trip.data)} saiu com ${nf(i.trip.km_saida)} km; a anterior terminou em ${nf(i.prev.km_chegada)} km (${i.diff > 0 ? 'lacuna de ' : 'retrocesso de '}${nf(Math.abs(i.diff))} km). Registros originais preservados.` });
    const lk = DB.lastKm(v.id).km;
    if (v.km_troca_oleo && lk != null && v.km_troca_oleo - lk <= 1000) out.push({ lvl: v.km_troca_oleo - lk <= 0 ? 'crit' : 'warn', t: `Troca de óleo do ${v.nome}`, d: v.km_troca_oleo - lk <= 0 ? `Prevista para ${nf(v.km_troca_oleo)} km; veículo já está com ${nf(lk)} km.` : `Faltam ${nf(v.km_troca_oleo - lk)} km (prevista para ${nf(v.km_troca_oleo)} km).` });
  }
  return out;
}
const hhmm5 = h => hhmm(h) || '00:00';
function cicloVeiculo(v) { // ciclo atual: do último abastecimento válido do veículo até agora (cada veículo com a sua referência)
  const F = DB.fuelings().filter(a => a.vehicle_id === v.id).sort((a, b) => (b.data + hhmm5(b.hora)).localeCompare(a.data + hhmm5(a.hora)));
  const ref = F[0];
  if (!ref) return { v, ref: null, cons: { ok: false, motivo: 'nenhum abastecimento registrado' } };
  const marco = ref.data + ' ' + hhmm5(ref.hora), vistos = new Set();
  const T = DB.trips().filter(t => {
    if (t.vehicle_id !== v.id || !(t.km_chegada >= t.km_saida)) return false;
    const dentro = t.data > ref.data || (t.data === ref.data && (t.hora_saida ? t.data + ' ' + hhmm5(t.hora_saida) >= marco : ref.km != null && t.km_saida >= ref.km));
    if (!dentro) return false;
    const k = t.chave_import || chaveViagem(t, v.placa); if (vistos.has(k)) return false; vistos.add(k); return true;
  });
  const conflitos = DB.inconsistencies(v.id).filter(i => T.some(t => t.id === i.trip.id)).length;
  return { v, ref, T, km: T.reduce((s, t) => s + (t.km_chegada - t.km_saida), 0), conflitos, cons: consumoVeiculo(v) };
}
function consumoVeiculo(v) { // método tanque cheio → tanque cheio: km entre os dois últimos tanques cheios ÷ litros colocados depois do primeiro até o segundo (inclusive)
  if (particular(v)) return { ok: false, motivo: 'veículo particular: uso e abastecimentos fora do serviço não são registrados' };
  const F = DB.fuelings().filter(a => a.vehicle_id === v.id).sort((a, b) => (a.data + hhmm5(a.hora)).localeCompare(b.data + hhmm5(b.hora)));
  const C = F.map((a, i) => i).filter(i => F[i].tanque_cheio === true && F[i].km != null);
  if (C.length < 2) return { ok: false, motivo: C.length ? 'aguardando o próximo tanque cheio' : 'nenhum tanque cheio com km registrado' };
  const i1 = C[C.length - 2], i2 = C[C.length - 1], a = F[i1], b = F[i2];
  const km = b.km - a.km, litros = Math.round(F.slice(i1 + 1, i2 + 1).reduce((s, x) => s + Number(x.litros || 0), 0) * 100) / 100;
  if (!(km > 0) || !(litros > 0)) return { ok: false, motivo: 'km ou litros inconsistentes entre os tanques cheios' };
  return { ok: true, km, litros, kml: km / litros, de: a, ate: b };
}
function frotaOperacao() { // estados reais: uso ativo = em utilização; ativo e sem uso = disponível; reserva não existe no sistema
  const V = DB.vehicles().filter(v => v.ativo !== false);
  const uso = V.filter(v => DB.activeUse(v.id)).length;
  return { total: V.length, uso, disp: V.length - uso, reservados: 0 };
}
function resumoOperacao() { // somente dados registrados (no modo oficial, os do Supabase já carregados; nenhuma consulta extra)
  const ini = today().slice(0, 8) + '01', fim = today(), V = DB.vehicles();
  const emAndamento = V.map(v => ({ v, u: DB.activeUse(v.id) })).filter(x => x.u);
  const vistos = new Set(), T = DB.trips().filter(t => { if (t.data < ini || t.data > fim || !(t.km_chegada >= t.km_saida)) return false; const k = t.chave_import || chaveViagem(t, DB.veh(t.vehicle_id)?.placa); if (vistos.has(k)) return false; vistos.add(k); return true; });
  const A = DB.fuelings().filter(a => a.data >= ini && a.data <= fim);
  const kmV = new Map(); T.forEach(t => kmV.set(t.vehicle_id, (kmV.get(t.vehicle_id) || 0) + (t.km_chegada - t.km_saida)));
  const km = [...kmV.values()].reduce((s, x) => s + x, 0), top = [...kmV.entries()].sort((a, b) => b[1] - a[1])[0];
  const kmPart = [...kmV.entries()].reduce((s, [id, x]) => s + (particular(DB.veh(id)) ? x : 0), 0);
  return { ini, fim, emAndamento, T, A, km, kmPart, top: top && top[1] > 0 ? { v: DB.veh(top[0]), km: top[1] } : null, totA: A.reduce((s, a) => s + a.total, 0) };
}
function rPainel() {
  const V = DB.vehicles(), ini = isoDay(addDays(new Date(), -29)), fim = today(), P = periodStats(ini, fim);
  const FO = frotaOperacao(), emUso = FO.uso, R = resumoOperacao(), C = V.map(cicloVeiculo), CR = C.filter(c => c.ref), CC = C.filter(c => c.cons.ok), cTotKm = CC.reduce((s, c) => s + c.cons.km, 0), cTotL = CC.reduce((s, c) => s + c.cons.litros, 0), cKm = CR.reduce((s, c) => s + c.km, 0), cViag = CR.reduce((s, c) => s + c.T.length, 0), mes = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const recent = [...P.T.map(t => ({ k: 'v', at: t.data + (t.hora_saida || ''), t })), ...P.A.map(a => ({ k: 'a', at: a.data + a.hora, a }))].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 7);
  const mine = DB.myUse();
  afterRender.painel = () => {
    bindVehActions();
    $('#k-ciclo')?.addEventListener('click', () => $('#ciclos')?.scrollIntoView({ behavior: 'smooth' }));
    const days = [...Array(30)].map((_, i) => isoDay(addDays(new Date(), i - 29)));
    mkChart('c-km', { type: 'bar', data: { labels: days.map(d => fd(d).slice(0, 5)), datasets: V.map((v, i) => ({ label: v.nome, backgroundColor: VCOL[i % VCOL.length], borderRadius: 3, data: days.map(d => P.T.filter(t => t.data === d && t.vehicle_id === v.id).reduce((s, t) => s + t.km_chegada - t.km_saida, 0)) })) }, options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${nf(c.raw)} km` } } }, scales: { x: { stacked: true, grid: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 12 } }, y: { stacked: true, ticks: { callback: v => nf(v) } } } } });
    mkChart('c-fuel', { type: 'doughnut', data: { labels: V.map(v => v.nome), datasets: [{ data: V.map(v => Math.round(P.A.filter(a => a.vehicle_id === v.id).reduce((s, a) => s + Number(a.litros || 0), 0) * 10) / 10), backgroundColor: V.map((_, i) => VCOL[i % VCOL.length]), borderColor: css('--surface'), borderWidth: 3 }] }, options: { maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } }, tooltip: { callbacks: { label: c => `${c.label}: ${nf(c.raw, 1)} L` } } } } });
  };
  return `
  ${podeOperar() ? `<div class="msg ${mine ? 'ok' : 'info'} acoes-op">${ico(mine ? 'check' : 'car')}<span>${mine ? `Você está com o <b>${esc(DB.veh(mine.vehicle_id).nome)}</b> desde ${fdt(mine.inicio)}.` : 'Você não está com nenhum veículo. Assuma o veículo sob sua responsabilidade para registrar viagens e abastecimentos.'}</span>
    <span class="acoes-bt">${mine ? `<a class="btn" href="#registro">${ico('route')}Registrar viagem</a><a class="btn sec" href="#abastecimento">${ico('fuel')}Registrar abastecimento</a>` : `<a class="btn" href="#registro">${ico('car')}Assumir veículo</a>`}</span></div>` : ''}
  <section class="kpis k8" aria-label="Indicadores dos últimos 30 dias">
    <div class="kpi" style="--tone:var(--navy-2)"><span class="k">${ico('car')}Veículos</span><span class="v">${V.length}</span><span class="s">${isAdmin() ? 'cadastrados' : 'autorizados para você'}</span></div>
    <div class="kpi" style="--tone:var(--ok)"><span class="k">Disponíveis</span><span class="v">${FO.disp}</span><span class="s">prontos para uso</span></div>
    <div class="kpi" style="--tone:var(--electric)"><span class="k">Em utilização</span><span class="v">${emUso}</span><span class="s">com funcionário agora</span></div>
    <div class="kpi" id="k-ciclo" role="button" tabindex="0" style="cursor:pointer;--tone:var(--cyan)"><span class="k">${ico('route')}Viagens no ciclo</span><span class="v">${CR.length ? nf(cViag) : '—'}</span><span class="s">${CR.length ? 'desde o último abastecimento de cada veículo' : 'Sem referência de abastecimento'}</span></div>
    <div class="kpi" style="--tone:var(--cyan)"><span class="k">Km no ciclo</span><span class="v">${CR.length ? nf(cKm) : '—'}</span><span class="s">${CR.length ? `soma dos ciclos atuais (${CR.length} de ${V.length} veículos)` : 'Sem referência de abastecimento'}</span></div>
    <div class="kpi" style="--tone:var(--warn)"><span class="k">${ico('fuel')}Abastecimentos</span><span class="v">${P.A.length}</span><span class="s">${nf(P.lit, 0)} L nos últimos 30 dias</span></div>
    <div class="kpi" style="--tone:var(--graphite)"><span class="k">Consumo médio</span>${CC.length ? `<span class="v">${nf(cTotKm / cTotL, 1)} km/L</span><span class="s">${nf(cTotKm)} km ÷ ${nf(cTotL, 1)} L · tanque cheio a tanque cheio (${CC.length} de ${V.length} veículos)</span>` : `<span class="v" style="font-size:17px">Dados insuficientes</span><span class="s">precisa de dois abastecimentos com tanque cheio e km informada</span>`}</div>
    <div class="kpi" style="--tone:var(--electric)"><span class="k">${ico('car')}Frota em operação</span><span class="fo"><span><b>${FO.uso}</b>em uso</span><span><b>${FO.disp}</b>disponíveis</span><span><b>${FO.reservados}</b>reservados</span></span><span class="s">${FO.total} veículos ativos</span></div>
  </section>
  <section class="card"><header><h2>Frota agora</h2><span class="grow"></span><span class="muted" style="font-size:12px">Última km calculada a partir das viagens de todos os usuários</span></header>
    <div class="fleet">${V.map(v => vehCard(v)).join('') || '<div class="empty">Nenhum veículo autorizado.</div>'}</div></section>
  <section class="card" id="ciclos"><header><h2>Ciclo atual por veículo</h2><span class="grow"></span><span class="muted" style="font-size:12px">desde o último abastecimento de cada veículo</span></header>
    ${table([{ h: 'Veículo', f: c => vehLabel(c.v) }, { h: 'Último abastecimento', f: c => c.ref ? `${fd(c.ref.data)} ${esc(hhmm(c.ref.hora))}${c.ref.km != null ? ` · <span class="mono">${nf(c.ref.km)} km</span>` : ''}` : '<span class="muted">Sem referência de abastecimento</span>' }, { h: 'Viagens', n: 1, f: c => c.ref ? c.T.length : '—' }, { h: 'Km percorridos', n: 1, f: c => c.ref ? `<span class="mono">${nf(c.km)}</span>` : '—' }, { h: 'Consumo médio', f: c => c.cons.ok ? `<b class="mono">${nf(c.cons.kml, 1)} km/L</b><div class="muted" style="font-size:12px">${nf(c.cons.km)} km ÷ ${nf(c.cons.litros, 2)} L · ${fd(c.cons.de.data)} a ${fd(c.cons.ate.data)}</div>` : `<span class="muted">Dados insuficientes</span><div class="muted" style="font-size:12px">${esc(c.cons.motivo)}</div>` }, { h: 'Conflitos de km', f: c => particular(c.v) ? '<span class="muted">Não se aplica</span>' : c.ref && c.conflitos ? `<span class="pill p-warn">${c.conflitos}</span>` : c.ref ? '<span class="pill p-ok">0</span>' : '—' }], C, 'Nenhum veículo.')}
    <p class="muted" style="font-size:12px;margin:10px 0 0">Consumo médio (tanque cheio a tanque cheio): km percorridos entre os dois últimos abastecimentos com tanque cheio ÷ litros colocados depois do primeiro até o segundo, incluindo abastecimentos parciais no meio. Abastecimentos antigos sem essa informação não entram no cálculo. O total da frota soma km e litros de todos os veículos (não é média de médias). Conflitos de km aparecem no Registro.</p></section>
  <div class="grid g-dash">
    <section class="card"><header><h2>Quilometragem por dia</h2><span class="grow"></span><span class="muted" style="font-size:12px">${fd(ini)} a ${fd(fim)}</span></header><div class="chart-box"><canvas id="c-km" aria-label="Gráfico de km por dia"></canvas></div></section>
    <section class="card"><header><h2>Litros abastecidos</h2><span class="grow"></span><span class="muted" style="font-size:12px">30 dias, por veículo</span></header><div class="chart-box"><canvas id="c-fuel" aria-label="Gráfico de litros abastecidos por veículo"></canvas></div></section>
  </div>
  <div class="grid g2">
    <section class="card"><header><h2>Resumo da Operação</h2><span class="grow"></span><span class="muted" style="font-size:12px">${esc(mes)}</span></header>
      ${R.emAndamento.length || R.T.length || R.A.length ? `<div class="resumo">
        <div class="ri"><span class="ri-i" style="--tone:var(--electric)">${ico('route')}</span><div><span class="k">Viagens em andamento</span><b class="v">${R.emAndamento.length}</b><span class="s">${R.emAndamento.length ? R.emAndamento.map(x => `${esc(x.v.nome)} · ${esc(DB.user(x.u.user_id)?.nome || '')}`).join('<br>') : 'nenhum veículo assumido agora'}</span></div></div>
        <div class="ri"><span class="ri-i" style="--tone:var(--warn)">${ico('fuel')}</span><div><span class="k">Abastecimentos no mês</span><b class="v">${R.A.length}</b><span class="s">${R.A.length ? nf(R.A.reduce((s, a) => s + Number(a.litros || 0), 0), 1) + ' L' : 'nenhum registrado'}</span></div></div>
        <div class="ri"><span class="ri-i" style="--tone:var(--cyan)">${ico('gauge')}</span><div><span class="k">Quilometragem no mês</span><b class="v">${nf(R.km)} km</b><span class="s">${R.T.length} viagens válidas, sem repetição${R.kmPart ? `<br>${nf(R.kmPart)} km em veículos particulares` : ''}</span></div></div>
        <div class="ri"><span class="ri-i" style="--tone:var(--ok)">${ico('car')}</span><div><span class="k">Veículo mais utilizado</span><b class="v">${R.top ? esc(R.top.v.nome) : '—'}</b><span class="s">${R.top ? `${esc(R.top.v.placa)} · ${nf(R.top.km)} km no mês` : 'sem viagens no mês'}</span></div></div>
      </div>` : '<div class="empty">Nenhuma operação registrada neste mês.</div>'}
      <p class="muted" style="font-size:12px;margin:10px 0 0">Período: ${fd(R.ini)} a ${fd(R.fim)}. "Em andamento" são os veículos assumidos e ainda não liberados.</p></section>
    <section class="card"><header><h2>Histórico recente</h2></header>
      <div class="list">${recent.map(r => r.k === 'v' ? `<div class="li">${ico('route')}<div class="t"><b>${esc(DB.veh(r.t.vehicle_id).nome)}</b> · ${esc(r.t.origem_destino)}<div class="muted" style="font-size:12px">${fd(r.t.data)} ${esc(r.t.hora_saida || '')} · ${esc(DB.user(r.t.user_id)?.nome || r.t.usuario_texto)} · <span class="mono">${nf(r.t.km_chegada - r.t.km_saida)} km</span></div></div></div>` : `<div class="li">${ico('fuel')}<div class="t"><b>${esc(DB.veh(r.a.vehicle_id).nome)}</b> · ${esc(r.a.posto || 'Abastecimento')}<div class="muted" style="font-size:12px">${fd(r.a.data)} ${esc(r.a.hora)} · <span class="mono">${nf(r.a.litros, 2)} L</span></div></div></div>`).join('') || '<div class="empty">Sem movimentação no período.</div>'}</div></section>
  </div>`;
}

/* ───────────── 2. Registro de viagens ───────────── */
function rRegistro() {
  const mine = DB.myUse(), V = DB.vehicles();
  const vid = mine ? mine.vehicle_id : (S.regFilter || V[0]?.id);
  const v = DB.veh(vid);
  let top = '';
  if (!podeOperar()) top = `<div class="msg info">${ico('shield')}<span>Esta conta é exclusivamente administrativa: consulta e corrige registros, mas não assume veículos nem registra viagens. Selecione um veículo para ver o histórico.</span></div>`;
  else if (!mine) top = `<section class="card"><header><h2>Assuma um veículo para registrar</h2></header><div class="fleet">${V.filter(autorizadoEm).map(x => vehCard(x)).join('') || '<div class="empty">Nenhum veículo sob sua responsabilidade ou autorização.</div>'}</div></section>`;
  else {
    const lk = DB.lastKm(vid), fid = uid(), part = particular(v);
    top = `<section class="card"><header><h2>Nova viagem</h2><span class="grow"></span>${vehLabel(v)}</header>
      <div class="lastkm">${ico('gauge')}<div><div class="muted" style="font-size:12px">${part ? 'Última quilometragem registrada (só referência)' : 'Última quilometragem válida do veículo'}</div><b>${lk.km != null ? nf(lk.km) + ' km' : 'Sem registro'}</b><div class="muted" style="font-size:12px">Fonte: ${esc(lk.fonte)}</div></div></div>
      <form class="f" id="tf" data-fid="${fid}" style="margin-top:14px" novalidate>
        <label class="fld">Data<input id="t-data" type="date" value="${today()}" required></label>
        <label class="fld">Hora de saída<input id="t-hs" type="time" required></label>
        <label class="fld">Hora de chegada<input id="t-hc" type="time"></label>
        <label class="fld">KM de saída<input id="t-kms" type="number" inputmode="numeric" min="0" value="${part ? '' : lk.km ?? ''}" required><span class="hint muted">${part ? 'Veículo particular: digite a km do hodômetro no início desta viagem.' : 'Preenchida com a última km. Só aumente se houver uso não registrado.'}</span></label>
        <label class="fld">KM de chegada<input id="t-kmc" type="number" inputmode="numeric" min="0" required><span class="hint muted" id="t-rod">&nbsp;</span></label>
        <label class="fld w">Origem / Destino<input id="t-od" required placeholder="Ex.: Sede → Obra Residencial"></label>
        <label class="fld">Nome do motorista (legível)<input id="t-mot" value="${esc(S.user.nome)}" required></label>
        <label class="fld">Finalidade<input id="t-fin" placeholder="Ex.: Visita técnica"></label>
        <label class="fld">Usuário<input value="${esc(S.user.usuario)}" readonly></label>
        <label class="fld w">Observações<textarea id="t-obs" rows="2"></textarea></label>
        <label class="check w"><input type="checkbox" id="t-visto"> Visto do motorista: confirmo que as informações estão corretas.</label>
        <div class="w" id="t-err"></div>
        <div class="w bar"><button class="btn" id="t-save">${ico('check')}Salvar viagem</button><button type="button" class="btn sec" data-rel="${vid}">${ico('key')}Liberar veículo</button></div>
      </form></section>`;
  }
  const T = DB.ordered(vid).reverse(), inc = new Set(DB.inconsistencies(vid).map(i => i.trip.id));
  afterRender.registro = () => {
    bindVehActions(); bindEdicao();
    $('#reg-v')?.addEventListener('change', e => { S.regFilter = e.target.value; route(); });
    const f = $('#tf'); if (!f) return;
    const upd = () => { const s = +$('#t-kms').value, c = +$('#t-kmc').value; $('#t-rod').textContent = $('#t-kmc').value && c >= s ? `${nf(c - s)} km rodados` : ' '; };
    $('#t-kms').oninput = $('#t-kmc').oninput = upd;
    $('#t-hs').value = new Date().toTimeString().slice(0, 5);
    f.onsubmit = async e => {
      e.preventDefault(); const btn = $('#t-save'); if (btn.disabled) return;
      const g = id => $('#' + id).value.trim(), lk = DB.lastKm(vid).km ?? 0, part = particular(DB.veh(vid));
      const t = { id: f.dataset.fid, vehicle_id: vid, user_id: S.user.id, data: g('t-data'), hora_saida: g('t-hs'), hora_chegada: g('t-hc'), km_saida: Number(g('t-kms')), km_chegada: Number(g('t-kmc')), origem_destino: g('t-od'), motorista: g('t-mot'), finalidade: g('t-fin'), visto: $('#t-visto').checked, usuario_texto: S.user.usuario, obs: g('t-obs'), origem: 'app', criado_em: new Date().toISOString() };
      let err = '';
      if (!t.data || !t.hora_saida) err = 'Informe data e hora de saída.';
      else if (t.data > today()) err = 'A data não pode ser futura.';
      else if (g('t-kms') === '' || g('t-kmc') === '') err = 'Informe KM de saída e KM de chegada.';
      else if (!part && t.km_saida < lk) err = `KM de saída menor que a última km registrada (${nf(lk)}). Confira o hodômetro.`;
      else if (t.km_chegada < t.km_saida) err = 'KM de chegada não pode ser menor que a KM de saída.';
      else if (t.km_chegada - t.km_saida > 1500) err = 'Distância acima de 1.500 km em uma viagem. Confira os valores.';
      else if (!t.origem_destino || !t.motorista) err = 'Informe origem/destino e o nome do motorista.';
      else if (!t.visto) err = 'Marque o visto do motorista para confirmar.';
      if (err) { $('#t-err').innerHTML = `<div class="msg err">${ico('alert')}${esc(err)}</div>`; return; }
      const gap = t.km_saida - lk;
      const go = async () => { btn.disabled = true; try { const r = await DB.addTrip(t); toast(r === 'repetido' ? 'Esta viagem já estava salva. Nada foi duplicado.' : part ? `Viagem salva: ${nf(t.km_chegada - t.km_saida)} km rodados.` : 'Viagem salva. Última km atualizada.'); route(); } catch (x) { btn.disabled = false; $('#t-err').innerHTML = `<div class="msg err">${ico('alert')}${esc(x.message)}</div>`; } };
      if (!part && gap > 0) dialog(`<div class="dh"><h2>KM de saída acima da última registrada</h2></div><div class="dialog-body"><p>Há <b>${nf(gap)} km</b> sem registro entre a última viagem (${nf(lk)} km) e esta saída (${nf(t.km_saida)} km). A viagem será salva e a diferença ficará marcada como "KM divergente" no Registro.</p></div><div class="dialog-foot"><button class="btn sec" id="c">Corrigir</button><button class="btn" id="o">Salvar assim mesmo</button></div>`, d => { $('#c', d).onclick = closeDlg; $('#o', d).onclick = () => { closeDlg(); go(); }; });
      else go();
    };
  };
  return `${top}
  <section class="card"><header><h2>Viagens do veículo</h2><span class="grow"></span>
    ${mine ? vehLabel(v) : `<label class="fld" style="min-width:220px"><select id="reg-v" aria-label="Veículo">${V.map(x => `<option value="${x.id}" ${x.id === vid ? 'selected' : ''}>${esc(x.nome)} – ${esc(x.placa)}</option>`).join('')}</select></label>`}</header>
    ${table([
      { h: 'Data', f: r => fd(r.data) }, { h: 'Saída', f: r => esc(r.hora_saida) }, { h: 'Chegada', f: r => esc(r.hora_chegada) },
      { h: 'KM saída', n: 1, f: r => `<span class="mono">${nf(r.km_saida)}</span>` }, { h: 'KM chegada', n: 1, f: r => `<span class="mono">${nf(r.km_chegada)}</span>` },
      { h: 'Rodado', n: 1, f: r => `<span class="mono">${nf(r.km_chegada - r.km_saida)}</span>` }, { h: 'Origem / Destino', f: r => esc(r.origem_destino) },
      { h: 'Motorista', f: r => esc(r.motorista) }, { h: 'Finalidade', f: r => esc(r.finalidade) }, { h: 'Visto', f: r => r.visto ? 'OK' : '' },
      { h: 'Situação', f: r => inc.has(r.id) ? '<span class="pill p-warn">KM divergente</span>' : r.origem === 'importacao' ? '<span class="pill p-cyan">Importada</span>' : '<span class="pill p-ok">Válida</span>' },
    ], T.slice(0, 40).map(r => ({ ...r, __flag: inc.has(r.id), __sel: 't:' + r.id })), 'Nenhuma viagem registrada para este veículo.')}
    ${T.length > 40 ? `<p class="muted" style="font-size:12px">Mostrando as 40 mais recentes de ${T.length}. Use Relatórios para o histórico completo.</p>` : ''}
  </section>`;
}

/* Editar e excluir (ações distintas) */
/* Seleção: Editar e Excluir só aparecem depois de tocar/clicar em uma viagem ou abastecimento (barra inferior). */
function selRec() { const x = S.sel; if (!x) return null; const r = (x.k === 't' ? DB.d.trips : DB.d.fuelings).find(y => y.id === x.id); return r && $(`tr[data-sel="${x.k}:${x.id}"]`) ? { ...x, r } : null; }
function limpaSel() { S.sel = null; $$('tr.sel').forEach(t => { t.classList.remove('sel'); t.setAttribute('aria-selected', 'false'); }); const b = $('#selbar'); if (b) b.hidden = true; }
function mostraSel() {
  const x = selRec(); if (!x) return limpaSel();
  $$('tr[data-sel]').forEach(t => { const on = t.dataset.sel === x.k + ':' + x.id; t.classList.toggle('sel', on); t.setAttribute('aria-selected', String(on)); });
  let b = $('#selbar'); if (!b) { b = document.createElement('div'); b.id = 'selbar'; b.className = 'selbar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Ações do registro selecionado'); ($('#app') || document.body).append(b); }
  const r = x.r, v = DB.veh(r.vehicle_id), pode = DB.canEdit(r);
  const desc = x.k === 't' ? `<small>Viagem selecionada</small><b>${esc(v?.nome || '')} · ${fd(r.data)} ${esc(hhmm(r.hora_saida))} · ${nf(r.km_saida)} → ${nf(r.km_chegada)} km</b>` : `<small>Abastecimento selecionado</small><b>${esc(v?.nome || '')} · ${fd(r.data)} ${esc(hhmm(r.hora))} · ${nf(r.litros, 2)} L · ${brl(r.total)}</b>`;
  b.innerHTML = `<div class="sb-t">${desc}${pode ? '' : '<span>Registro de outra pessoa: só o autor ou um administrador pode alterar.</span>'}</div>
    <div class="sb-a">${pode ? `<button type="button" class="btn" id="sb-e">Editar</button><button type="button" class="btn danger" id="sb-x">Excluir</button>` : ''}<button type="button" class="btn sec" id="sb-c">Fechar</button></div>`;
  b.hidden = false;
  $('#sb-c').onclick = limpaSel;
  if (pode) { $('#sb-e').onclick = () => x.k === 't' ? tripDialog(r) : fuelDialog(r); $('#sb-x').onclick = () => excluirReg(x.k, r); }
}
document.addEventListener('click', e => {
  const tr = e.target.closest('tr[data-sel]'); if (!tr || e.target.closest('a,button,input,select,textarea,label')) return;
  const [k, id] = tr.dataset.sel.split(':'); if (S.sel?.id === id) limpaSel(); else { S.sel = { k, id }; mostraSel(); }
});
document.addEventListener('keydown', e => {
  const tr = e.target.closest?.('tr[data-sel]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tr.click(); }
  else if (e.key === 'Escape' && S.sel && !$('#dlg')?.open) limpaSel();
});
function excluirReg(k, r) {
  const v = DB.veh(r.vehicle_id);
  if (k === 't') confirmaExclusao({ titulo: 'Excluir viagem?', desc: `<b>${esc(v?.nome)}</b> · ${fd(r.data)} ${esc(r.hora_saida || '')} · ${nf(r.km_saida)} → ${nf(r.km_chegada)} km · ${esc(r.origem_destino)} · ${esc(DB.user(r.user_id)?.nome || r.motorista)}`, semMotivo: true, aviso: 'A viagem deixa de contar na última km, nos indicadores e nos relatórios. Os dados ficam guardados na auditoria.', ok: () => DB.delTrip(r.id) });
  else confirmaExclusao({ titulo: 'Excluir abastecimento?', desc: `<b>${esc(v?.nome)}</b> · ${fd(r.data)} ${esc(r.hora)} · ${nf(r.litros, 2)} L · ${brl(r.total)}${r.posto ? ' · ' + esc(r.posto) : ''}`, semMotivo: true, aviso: 'O abastecimento deixa de contar no consumo e nos relatórios. Os dados ficam guardados na auditoria.', ok: () => DB.delFuel(r.id) });
}
function confirmaExclusao({ titulo, desc, motivo, semMotivo, aviso, ok }) {
  dialog(`<form id="xf"><div class="dh"><h2>${esc(titulo)}</h2></div><div class="dialog-body">
    <p style="margin:0">${desc}</p>${aviso ? `<div class="msg info">${esc(aviso)}</div>` : ''}
    ${semMotivo ? '' : `<label class="fld">Justificativa${motivo ? ' (obrigatória)' : ' (opcional)'}<textarea id="x-mt" rows="2" maxlength="300"></textarea></label>`}<div id="x-err"></div></div>
    <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn danger">Excluir</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#xf', d).onsubmit = async e => { e.preventDefault(); const m = $('#x-mt', d)?.value.trim() || ''; if (motivo && !m) { $('#x-err').innerHTML = '<div class="msg err">Informe a justificativa.</div>'; return; } try { await ok(m); closeDlg(); toast('Registro excluído. A auditoria guarda os dados anteriores.'); route(); } catch (x) { $('#x-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
  });
}
const alheio = r => r.user_id !== S.user.id;
function bindEdicao() { } // ações agora na barra do registro selecionado (mostraSel)
function tripDialog(t) {
  dialog(`<form id="etf"><div class="dh"><h2>Editar viagem</h2></div><div class="dialog-body"><div class="f" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
    <label class="fld">Data<input id="e-data" type="date" value="${t.data}"></label>
    <label class="fld">Hora de saída<input id="e-hs" type="time" value="${esc(String(t.hora_saida || '').slice(0, 5))}"></label>
    <label class="fld">Hora de chegada<input id="e-hc" type="time" value="${esc(String(t.hora_chegada || '').slice(0, 5))}"></label>
    <label class="fld">KM de saída<input id="e-kms" type="number" inputmode="numeric" min="0" value="${t.km_saida}"></label>
    <label class="fld">KM de chegada<input id="e-kmc" type="number" inputmode="numeric" min="0" value="${t.km_chegada}"></label>
    <label class="fld" style="grid-column:1/-1">Origem / Destino<input id="e-od" value="${esc(t.origem_destino)}"></label>
    <label class="fld">Motorista<input id="e-mot" value="${esc(t.motorista)}"></label>
    <label class="fld">Finalidade<input id="e-fin" value="${esc(t.finalidade || '')}"></label>
    <label class="fld" style="grid-column:1/-1">Observações<input id="e-obs" value="${esc(t.obs || '')}"></label>
    <label class="check"><input type="checkbox" id="e-visto" ${t.visto ? 'checked' : ''}> Visto do motorista</label></div><div id="e-err"></div></div>
    <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn">Salvar alterações</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#etf', d).onsubmit = async e => {
      e.preventDefault(); const g = id => $('#' + id, d).value.trim();
      const p = { data: g('e-data'), hora_saida: g('e-hs') || null, hora_chegada: g('e-hc') || null, km_saida: Number(g('e-kms')), km_chegada: Number(g('e-kmc')), origem_destino: g('e-od'), motorista: g('e-mot'), finalidade: g('e-fin') || null, obs: g('e-obs') || null, visto: $('#e-visto', d).checked };
      let err = '';
      if (!p.data) err = 'Informe a data.'; else if (p.data > today()) err = 'A data não pode ser futura.';
      else if (g('e-kms') === '' || g('e-kmc') === '' || p.km_saida < 0) err = 'Informe KM de saída e de chegada.';
      else if (p.km_chegada < p.km_saida) err = 'KM de chegada não pode ser menor que a KM de saída.';
      else if (!p.origem_destino || !p.motorista) err = 'Informe origem/destino e motorista.';
      if (err) { $('#e-err').innerHTML = `<div class="msg err">${esc(err)}</div>`; return; }
      try { await DB.editTrip(t.id, p); closeDlg(); toast('Viagem atualizada. Indicadores recalculados.'); route(); } catch (x) { $('#e-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; }
    };
  });
}
function fuelDialog(a) {
  dialog(`<form id="eff"><div class="dh"><h2>Editar abastecimento</h2></div><div class="dialog-body"><div class="f" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
    <label class="fld">Data<input id="e-data" type="date" value="${a.data}"></label>
    <label class="fld">Horário<input id="e-hora" type="time" value="${esc(String(a.hora || '').slice(0, 5))}"></label>
    <label class="fld">KM do veículo<input id="e-km" type="number" min="0" inputmode="numeric" value="${a.km ?? ''}"></label>
    <label class="fld">Posto<input id="e-posto" value="${esc(a.posto || '')}"></label>
    <label class="fld">Combustível<select id="e-comb">${['Gasolina', 'Etanol', 'Diesel', 'GNV', 'Outro'].map(c => `<option ${c === a.combustivel ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="fld">Houve requisição da Masters?<select id="e-mod">${Object.entries(MODQ).map(([k, l]) => `<option value="${k}" ${k === a.modalidade ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="fld">Valor total (R$)<input id="e-tot" inputmode="decimal" value="${nf(a.total, 2)}"></label>
    <label class="fld">Preço por litro (R$/L)<input id="e-prec" inputmode="decimal" value="${nf(a.preco_litro, 3)}"></label>
    <label class="fld">Completou o tanque?<select id="e-tq"><option value="" ${a.tanque_cheio == null ? 'selected' : ''}>Não informado</option><option value="1" ${a.tanque_cheio === true ? 'selected' : ''}>Sim, tanque cheio</option><option value="0" ${a.tanque_cheio === false ? 'selected' : ''}>Não, parcial</option></select></label>
    <label class="fld" style="grid-column:1/-1">Observações<input id="e-obs" value="${esc(a.obs || '')}"></label></div><div id="e-err"></div></div>
    <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn">Salvar alterações</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#eff', d).onsubmit = async e => {
      e.preventDefault(); const t = pbr($('#e-tot', d).value), pr = pbr($('#e-prec', d).value), km = $('#e-km', d).value === '' ? null : Number($('#e-km', d).value);
      let err = '';
      if (!$('#e-data', d).value || !$('#e-hora', d).value) err = 'Informe data e horário.'; else if ($('#e-data', d).value > today()) err = 'A data não pode ser futura.';
      else if (!(t > 0)) err = 'Valor total inválido.'; else if (!(pr > 0)) err = 'Preço por litro inválido.'; else if (km != null && km < 0) err = 'A quilometragem deve ser 0 ou maior.';
      else if ($('#e-tq', d).value === '1' && km == null) err = 'Com tanque cheio, informe a km do veículo.';
      if (err) { $('#e-err').innerHTML = `<div class="msg err">${esc(err)}</div>`; return; }
      try { await DB.editFuel(a.id, { data: $('#e-data', d).value, hora: $('#e-hora', d).value, km, posto: $('#e-posto', d).value.trim() || null, combustivel: $('#e-comb', d).value, modalidade: $('#e-mod', d).value, tanque_cheio: $('#e-tq', d).value === '' ? null : $('#e-tq', d).value === '1', total: t, preco_litro: pr, litros: Math.round(t / pr * 100) / 100, obs: $('#e-obs', d).value.trim() || null }); closeDlg(); toast('Abastecimento atualizado.'); route(); } catch (x) { $('#e-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; }
    };
  });
}

/* ───────────── 3. Cadastros ───────────── */
function rCadastros() {
  const V = isAdmin() ? DB.vativos() : DB.vehicles();
  afterRender.cadastros = () => {
    $('#nv')?.addEventListener('click', () => vehicleDialog());
    $$('[data-edv]').forEach(b => b.onclick = () => vehicleDialog(DB.veh(b.dataset.edv)));
    $$('[data-xv]').forEach(b => b.onclick = () => { const v = DB.veh(b.dataset.xv); confirmaExclusao({ titulo: 'Excluir veículo?', desc: `<b>${esc(v.nome)}</b> · placa ${esc(v.placa)} · última km ${nf(DB.lastKm(v.id).km)}`, motivo: true, aviso: 'O veículo sai do cadastro e das telas de operação. Viagens, abastecimentos e histórico de uso continuam preservados nos relatórios e na auditoria.', ok: m => DB.delVehicle(v.id, m) }); });
  };
  return `<section class="card"><header><h2>Veículos</h2><span class="grow"></span>${isAdmin() ? `<button class="btn" id="nv">${ico('plus')}Novo veículo</button>` : '<span class="muted" style="font-size:12px">Somente consulta. Cadastro feito pelo administrador.</span>'}</header>
  ${table([
    { h: 'Veículo', f: v => `<b>${esc(v.nome)}</b><div class="muted" style="font-size:12px">${esc(v.modelo || '')}</div>` }, { h: 'Placa', f: v => `<span class="plate">${esc(v.placa)}</span>` },
    { h: 'Propriedade', f: pillProp }, { h: 'Responsável padrão', f: v => esc(DB.user(v.responsavel)?.nome || '—') }, { h: 'Última km', n: 1, f: v => `<span class="mono">${nf(DB.lastKm(v.id).km)}</span>` },
    { h: 'Troca de óleo', n: 1, f: v => v.km_troca_oleo ? `<span class="mono">${nf(v.km_troca_oleo)}</span>` : '—' }, { h: 'Situação', f: v => { const s = statusOf(v); return `<span class="pill ${s.cls}">${s.txt}</span>`; } },
    ...(isAdmin() ? [{ h: '', f: v => `<span style="display:inline-flex;gap:6px"><button class="btn sm sec" data-edv="${v.id}">Editar</button><button class="btn sm sec danger-t" data-xv="${v.id}">Excluir</button></span>` }] : []),
  ], V)}
  <p class="muted" style="font-size:12px;margin:10px 0 0">Sem limite de veículos. Placas são comparadas sem traço e sem espaço, para impedir duplicidade (QZH-4A95 = QZH4A95). Excluir um veículo o retira do cadastro sem apagar viagens, abastecimentos e histórico de uso.</p></section>`;
}
function vehicleDialog(v) {
  const U = DB.d.users.filter(operador);
  dialog(`<form id="vf"><div class="dh"><h2>${v ? 'Editar veículo' : 'Novo veículo'}</h2></div><div class="dialog-body"><div class="f" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">
    <label class="fld">Identificação *<input id="v-nome" value="${esc(v?.nome)}" placeholder="Ex.: Fiat Mobi"></label>
    <label class="fld">Modelo<input id="v-mod" value="${esc(v?.modelo)}"></label>
    <label class="fld">Placa *<input id="v-pl" value="${esc(v?.placa)}" placeholder="ABC1D23"></label>
    <label class="fld">Tipo de propriedade *<select id="v-prop"><option value="empresa" ${particular(v) ? '' : 'selected'}>Veículo da empresa</option><option value="particular" ${particular(v) ? 'selected' : ''}>Veículo particular</option></select><span class="hint muted">Particular: viagens para reembolso, sem exigir sequência de km.</span></label>
    <label class="fld">KM inicial<input id="v-km" type="number" min="0" value="${v?.km_inicial ?? 0}"></label>
    <label class="fld">KM da próxima troca de óleo<input id="v-oleo" type="number" min="0" value="${v?.km_troca_oleo ?? ''}"></label>
    <label class="fld">Responsável padrão<select id="v-resp"><option value="">Sem responsável</option>${U.map(u => `<option value="${u.id}" ${v?.responsavel === u.id ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select></label>
    ${v ? `<label class="check"><input type="checkbox" id="v-at" ${v.ativo ? 'checked' : ''}> Veículo ativo</label>` : ''}
    </div><div id="v-err"></div></div>
    <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn">Salvar</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#vf', d).onsubmit = async e => { e.preventDefault(); try { await DB.saveVehicle({ ...(v || {}), id: v?.id, nome: $('#v-nome').value.trim(), modelo: $('#v-mod').value.trim(), placa: $('#v-pl').value.trim().toUpperCase(), tipo_propriedade: $('#v-prop').value, km_inicial: Number($('#v-km').value || 0), km_troca_oleo: $('#v-oleo').value ? Number($('#v-oleo').value) : null, responsavel: $('#v-resp').value || null, ativo: v ? $('#v-at').checked : true }); closeDlg(); toast('Veículo salvo.'); route(); } catch (x) { $('#v-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
  });
}

/* ───────────── 4. Abastecimento ───────────── */
const POSTO_PADRAO = 'Posto Atem - Posto Distrito II'; // padrão definido pelo usuário (editável no formulário)
const MOD = { avulso: 'Avulso / vinculado a viagem', req: 'Requisição Masters', func: 'Pago pelo funcionário' };
const MODQ = { req: 'Sim, requisição da Masters', func: 'Não, pago pelo funcionário', avulso: 'Não, avulso / vinculado a viagem' }; // opções da pergunta "Houve requisição da Masters?" (mesmos valores gravados)
function rAbastecimento() {
  const mine = DB.myUse(), V = DB.vehicles();
  let top = '';
  if (!podeOperar()) top = `<div class="msg info">${ico('shield')}<span>Esta conta é exclusivamente administrativa: consulta e corrige abastecimentos, mas não registra em nome dos funcionários.</span></div>`;
  else if (!mine) top = `<div class="msg info acoes-op">${ico('car')}<span>Para registrar um abastecimento, primeiro assuma o veículo sob sua responsabilidade.</span><span class="acoes-bt"><a class="btn" href="#registro">${ico('car')}Assumir veículo</a></span></div>`;
  else {
    const vid = mine.vehicle_id, lk = DB.lastKm(vid), postos = [...new Set([POSTO_PADRAO, ...DB.d.fuelings.map(a => a.posto).filter(Boolean)])];
    const trips = DB.ordered(vid).reverse().slice(0, 8);
    top = `<section class="card"><header><h2>Novo abastecimento</h2><span class="grow"></span>${vehLabel(DB.veh(vid))}</header>
    <form class="f" id="af" data-fid="${uid()}" novalidate>
      <label class="fld">Data<input id="a-data" type="date" value="${today()}"></label>
      <label class="fld">Horário<input id="a-hora" type="time"></label>
      <label class="fld">KM do veículo<input id="a-km" type="number" min="0" inputmode="numeric" value="${particular(DB.veh(vid)) ? '' : lk.km ?? ''}"><span class="hint muted">${particular(DB.veh(vid)) ? 'Km do hodômetro no abastecimento' : 'Sugerida pela última km válida'}</span></label>
      <label class="fld">Posto<input id="a-posto" list="postos" placeholder="Selecione ou digite" value="${esc(POSTO_PADRAO)}"><datalist id="postos">${postos.map(p => `<option value="${esc(p)}">`).join('')}</datalist></label>
      <label class="fld">Combustível<select id="a-comb">${['Gasolina', 'Etanol', 'Diesel', 'GNV', 'Outro'].map(c => `<option ${c === (DB.veh(vid).modelo || '').match(/Diesel/i)?.[0] ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label class="fld">Houve requisição da Masters?<select id="a-mod">${Object.entries(MODQ).map(([k, l]) => `<option value="${k}" ${k === 'req' ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="fld">Valor total pago (R$)<input id="a-tot" inputmode="decimal" placeholder="300,00"></label>
      <label class="fld">Preço por litro (R$/L)<input id="a-prec" inputmode="decimal" placeholder="6,19"></label>
      <label class="fld">Litros (calculado)<input id="a-lit" readonly tabindex="-1"></label>
      <fieldset class="fld tq"><legend>Completou o tanque? *</legend><span class="seg"><label><input type="radio" name="a-tq" value="1"> Sim, tanque cheio</label><label><input type="radio" name="a-tq" value="0"> Não, parcial</label></span><span class="hint muted">Usado no cálculo do consumo médio</span></fieldset>
      <label class="fld w">Viagem relacionada (opcional)<select id="a-trip"><option value="">Nenhuma</option>${trips.map(t => `<option value="${t.id}">${fd(t.data)} — ${esc(t.origem_destino)}</option>`).join('')}</select></label>
      <label class="fld w">Observações<input id="a-obs"></label>
      <div class="w" id="a-err"></div>
      <div class="w bar"><button class="btn" id="a-save">${ico('check')}Salvar abastecimento</button></div>
    </form></section>`;
  }
  const A = DB.fuelings().slice().sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  const P = periodStats(isoDay(addDays(new Date(), -29)), today());
  const inc = new Map(V.flatMap(v => [...DB.fuelInconsistencies(v.id)]));
  afterRender.abastecimento = () => {
    bindEdicao();
    const f = $('#af'); if (!f) return;
    $('#a-hora').value = new Date().toTimeString().slice(0, 5);
    const calc = () => { const t = pbr($('#a-tot').value), p = pbr($('#a-prec').value); $('#a-lit').value = t > 0 && p > 0 ? nf(Math.round(t / p * 100) / 100, 2) : ''; };
    $('#a-tot').oninput = $('#a-prec').oninput = calc;
    f.onsubmit = async e => {
      e.preventDefault(); const btn = $('#a-save'); if (btn.disabled) return;
      const t = pbr($('#a-tot').value), p = pbr($('#a-prec').value), km = $('#a-km').value === '' ? null : Number($('#a-km').value);
      let err = '';
      if (!$('#a-data').value || !$('#a-hora').value) err = 'Informe data e horário.';
      else if (!(t > 0)) err = 'Valor total inválido. Use números, por exemplo 300,00.';
      else if (!(p > 0)) err = 'Preço por litro inválido. Use números, por exemplo 6,19.';
      else if (km != null && km < 0) err = 'A quilometragem deve ser 0 ou maior.';
      else if (!$('[name="a-tq"]:checked')) err = 'Informe se o tanque foi completado (Sim ou Não).';
      else if ($('[name="a-tq"]:checked').value === '1' && km == null) err = 'Com tanque cheio, informe a km do veículo: ela é necessária para calcular o consumo.';
      if (err) { $('#a-err').innerHTML = `<div class="msg err">${ico('alert')}${esc(err)}</div>`; return; }
      btn.disabled = true;
      try {
        const r = await DB.addFuel({ id: f.dataset.fid, vehicle_id: mine.vehicle_id, user_id: S.user.id, trip_id: $('#a-trip').value || null, data: $('#a-data').value, hora: $('#a-hora').value, km, tanque_cheio: $('[name="a-tq"]:checked').value === '1', posto: $('#a-posto').value.trim(), combustivel: $('#a-comb').value, litros: Math.round(t / p * 100) / 100, preco_litro: p, total: t, modalidade: $('#a-mod').value, obs: $('#a-obs').value.trim(), origem: 'app', criado_em: new Date().toISOString() });
        toast(r === 'repetido' ? 'Este abastecimento já estava salvo. Nada foi duplicado.' : 'Abastecimento salvo.'); route();
      } catch (x) { btn.disabled = false; $('#a-err').innerHTML = `<div class="msg err">${ico('alert')}${esc(x.message)}</div>`; }
    };
  };
  return `${top}
  <section class="kpis"><div class="kpi" style="--tone:var(--warn)"><span class="k">Gasto em 30 dias</span><span class="v">${brl0(P.tot)}</span></div><div class="kpi" style="--tone:var(--cyan)"><span class="k">Litros em 30 dias</span><span class="v">${nf(P.lit, 1)}</span></div><div class="kpi" style="--tone:var(--electric)"><span class="k">Preço médio</span><span class="v">${P.lit ? brl(P.tot / P.lit) : '—'}</span><span class="s">por litro</span></div><div class="kpi" style="--tone:var(--graphite)"><span class="k">Abastecimentos</span><span class="v">${P.A.length}</span><span class="s">30 dias</span></div></section>
  <section class="card"><header><h2>Abastecimentos registrados</h2></header>
  ${table([
    { h: 'Data', f: a => fd(a.data) }, { h: 'Hora', f: a => esc(a.hora) }, { h: 'Veículo', f: a => vehLabel(DB.veh(a.vehicle_id)) }, { h: 'KM', n: 1, f: a => a.km != null ? `<span class="mono">${nf(a.km)}</span>${inc.has(a.id) ? `<div><span class="pill p-warn">KM divergente</span></div><div class="muted" style="font-size:12px">${esc(inc.get(a.id))}</div>` : ''}` : '—' },
    { h: 'Posto', f: a => esc(a.posto) }, { h: 'Combustível', f: a => esc(a.combustivel) }, { h: 'Modalidade', f: a => esc(MOD[a.modalidade] || '') },
    { h: 'Litros', n: 1, f: a => nf(a.litros, 2) }, { h: 'Tanque', f: a => a.tanque_cheio === true ? '<span class="pill p-ok">Cheio</span>' : a.tanque_cheio === false ? '<span class="pill p-mute">Parcial</span>' : '<span class="muted">Não informado</span>' }, { h: 'R$/L', n: 1, f: a => nf(a.preco_litro, 3) }, { h: 'Total', n: 1, f: a => brl(a.total) }, { h: 'Registrado por', f: a => esc(DB.user(a.user_id)?.nome || 'Importação') }
  ], A.slice(0, 40).map(a => ({ ...a, __flag: inc.has(a.id), __sel: 'f:' + a.id })))}
  <p class="muted" style="font-size:12px;margin:10px 0 0">Proteção contra duplicidade: cada formulário tem um identificador único (clique repetido, recarga ou reenvio não criam um segundo registro) e o sistema recusa abastecimento do mesmo veículo com mesma data, horário e valor.</p></section>`;
}

/* ───────────── 5. Relatórios ───────────── */
// Reembolso: S.rel.reemb = true/false quando a pessoa escolhe; null = automático (abre em "Desde o último reembolso" ao filtrar particulares ou abrir a aba)
const modoReemb = () => !S.rel.ciclo && (S.rel.reemb ?? (S.relTab === 'reembolso' || S.rel.prop === 'particular' || (!!S.rel.vid && particular(DB.veh(S.rel.vid)))));
const enviosRel = () => (S.rel.envios || []).map(id => DB.envios().find(e => e.id === id)).filter(Boolean); // exportação de envios já feitos
const contaReemb = t => S.rel.envios ? S.rel.envios.includes(DB.envioDe(t)?.id) : DB.pendente(t); // viagem que entra no total a reembolsar
const valorRel = v => Number(enviosRel().find(e => e.vehicle_id === v.id)?.valor_km) || VALOR_KM;
const ordT = (a, b) => (a.data + hhmm5(a.hora_saida)).localeCompare(b.data + hhmm5(b.hora_saida)), ordA = (a, b) => (a.data + hhmm5(a.hora)).localeCompare(b.data + hhmm5(b.hora));
function relReemb() { // viagens pendentes (ou dos envios escolhidos) e abastecimentos do mesmo intervalo, veículo a veículo
  const E = enviosRel(), u = S.rel.uid, V = S.rel.envios ? relVeiculos() : relVeiculos().filter(particular), T = [], A = [];
  for (const v of V) {
    const t = DB.trips().filter(x => x.vehicle_id === v.id && contaReemb(x) && (S.rel.envios || !u || x.user_id === u)); if (!t.length) continue;
    const e = E.find(x => x.vehicle_id === v.id), D = t.map(x => x.data).sort(), ini = e ? e.data_ini : D[0], fim = e ? e.data_fim : today();
    T.push(...t); A.push(...DB.fuelings().filter(a => a.vehicle_id === v.id && a.data >= ini && a.data <= fim && (S.rel.envios || !u || a.user_id === u)));
  }
  return { T: T.sort(ordT), A: A.sort(ordA) };
}
const noFiltro = v => (!S.rel.vid || v?.id === S.rel.vid) && (!S.rel.prop || tipoProp(v) === S.rel.prop);
const relVeiculos = () => S.rel.envios ? DB.d.vehicles.filter(v => enviosRel().some(e => e.vehicle_id === v.id)) : DB.vehicles().filter(noFiltro);
function relCiclos() { // um ciclo por veículo: do último abastecimento válido DELE até agora
  return relVeiculos().map(v => {
    const c = cicloVeiculo(v); if (!c.ref) return { v, ref: null, T: [], A: [] };
    const marco = c.ref.data + ' ' + hhmm5(c.ref.hora), u = S.rel.uid;
    const T = c.T.filter(t => !u || t.user_id === u).sort((a, b) => (a.data + hhmm5(a.hora_saida)).localeCompare(b.data + hhmm5(b.hora_saida)));
    const A = DB.fuelings().filter(a => a.vehicle_id === v.id && a.data + ' ' + hhmm5(a.hora) >= marco && (!u || a.user_id === u)).sort((a, b) => (a.data + hhmm5(a.hora)).localeCompare(b.data + hhmm5(b.hora)));
    const km = T.reduce((s, t) => s + (t.km_chegada - t.km_saida), 0), ult = T[T.length - 1];
    return { v, ref: c.ref, T, A, km, ult, conflitos: c.conflitos };
  });
}
const relPeriodo = v => { if (S.rel.envios || modoReemb()) { const e = enviosRel().find(x => x.vehicle_id === v.id), D = relReemb().T.filter(t => t.vehicle_id === v.id).map(t => t.data); return e ? { ini: e.data_ini, fim: e.data_fim } : { ini: D[0] || '', fim: D[D.length - 1] || '' }; } if (!S.rel.ciclo) return { ini: S.rel.ini, fim: S.rel.fim }; const r = DB.fuelings().filter(a => a.vehicle_id === v.id).sort((a, b) => (b.data + hhmm5(b.hora)).localeCompare(a.data + hhmm5(a.hora)))[0]; return { ini: r ? r.data : '', fim: today() }; };
function relData() {
  if (S.rel.envios || modoReemb()) return relReemb();
  if (S.rel.ciclo) { const C = relCiclos(); return { T: C.flatMap(c => c.T), A: C.flatMap(c => c.A), C }; }
  const { ini, fim, uid: u } = S.rel;
  const T = DB.trips().filter(t => t.data >= ini && t.data <= fim && noFiltro(DB.veh(t.vehicle_id)) && (!u || t.user_id === u)).sort((a, b) => (a.data + a.hora_saida).localeCompare(b.data + b.hora_saida));
  const A = DB.fuelings().filter(a => a.data >= ini && a.data <= fim && noFiltro(DB.veh(a.vehicle_id)) && (!u || a.user_id === u)).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  return { T, A };
}
function rRelatorios() {
  const V = DB.vehicles(), U = DB.d.users.filter(x => x.papel !== 'admin' || x.opera_veiculos), { T, A, C } = relData();
  const frota = relVeiculos().map(v => { const t = T.filter(x => x.vehicle_id === v.id), a = A.filter(x => x.vehicle_id === v.id), km = t.reduce((s, x) => s + x.km_chegada - x.km_saida, 0), l = a.reduce((s, x) => s + x.litros, 0); return { v, n: t.length, km, l, tot: a.reduce((s, x) => s + x.total, 0), dias: new Set(t.map(x => x.data)).size, kml: l && !particular(v) ? km / l : null }; });
  const porU = U.map(u => { const t = T.filter(x => x.user_id === u.id), a = A.filter(x => x.user_id === u.id); return { u, n: t.length, km: t.reduce((s, x) => s + x.km_chegada - x.km_saida, 0), na: a.length, tot: a.reduce((s, x) => s + x.total, 0) }; }).filter(x => x.n || x.na);
  // Reembolso: só veículos particulares, por veículo e por quem registrou; viagens já enviadas ficam fora do total
  const MR = modoReemb(), enviadas = T.filter(t => particular(DB.veh(t.vehicle_id)) && DB.envioDe(t)), temPart = V.some(particular);
  const reemb = [...new Map([...T.filter(DB.pendente, DB), ...A.filter(x => particular(DB.veh(x.vehicle_id)))].map(x => [x.vehicle_id + '|' + x.user_id, x])).values()].map(({ vehicle_id, user_id }) => {
    const meu = x => x.vehicle_id === vehicle_id && x.user_id === user_id, t = T.filter(x => meu(x) && DB.pendente(x)), a = A.filter(meu), soma = l => l.reduce((s, x) => s + x.total, 0);
    return { v: DB.veh(vehicle_id), u: DB.user(user_id), n: t.length, de: t[0]?.data, ate: t[t.length - 1]?.data, km: kmDe(t), na: a.length, tot: soma(a), pago: soma(a.filter(x => x.modalidade === 'func')) };
  });
  const tabs = { viagens: 'Viagens', abastecimentos: 'Abastecimentos', frota: 'Utilização da frota', usuarios: 'Por usuário', reembolso: 'Reembolso (particulares)' };
  let body = '';
  if (S.relTab === 'viagens') body = table([{ h: 'Data', f: r => fd(r.data) }, { h: 'Veículo', f: r => vehNome(DB.veh(r.vehicle_id)) }, { h: 'Propriedade', f: r => pillProp(DB.veh(r.vehicle_id)) }, { h: 'Saída', f: r => esc(r.hora_saida) }, { h: 'KM saída', n: 1, f: r => nf(r.km_saida) }, { h: 'KM chegada', n: 1, f: r => nf(r.km_chegada) }, { h: 'Rodado', n: 1, f: r => nf(r.km_chegada - r.km_saida) }, { h: 'Origem / Destino', f: r => esc(r.origem_destino) }, { h: 'Motorista', f: r => esc(r.motorista) }, { h: 'Finalidade', f: r => esc(r.finalidade) }, ...(T.some(t => particular(DB.veh(t.vehicle_id))) ? [{ h: 'Reembolso', f: r => { const e = DB.envioDe(r); return !particular(DB.veh(r.vehicle_id)) ? '—' : e ? `<span class="pill p-ok">Enviada ${fd(isoDay(new Date(e.criado_em)))}</span>` : '<span class="pill p-mute">Pendente</span>'; } }] : [])], T);
  if (S.relTab === 'abastecimentos') body = table([{ h: 'Data', f: a => fd(a.data) }, { h: 'Veículo', f: a => vehNome(DB.veh(a.vehicle_id)) }, { h: 'Propriedade', f: a => pillProp(DB.veh(a.vehicle_id)) }, { h: 'KM', n: 1, f: a => a.km != null ? nf(a.km) : '—' }, { h: 'Posto', f: a => esc(a.posto) }, { h: 'Modalidade', f: a => esc(MOD[a.modalidade]) }, { h: 'Litros', n: 1, f: a => nf(a.litros, 2) }, { h: 'Total', n: 1, f: a => brl(a.total) }], A);
  if (S.relTab === 'frota') body = table([{ h: 'Veículo', f: r => vehNome(r.v) }, { h: 'Propriedade', f: r => pillProp(r.v) }, { h: 'Viagens', n: 1, f: r => r.n }, { h: 'Dias em uso', n: 1, f: r => r.dias }, { h: 'Km rodados', n: 1, f: r => nf(r.km) }, { h: 'Litros', n: 1, f: r => nf(r.l, 1) }, { h: 'Gasto', n: 1, f: r => brl(r.tot) }, { h: 'Km/L (estim.)', n: 1, f: r => r.kml ? nf(r.kml, 1) : '—' }, { h: 'Última km', n: 1, f: r => nf(DB.lastKm(r.v.id).km) }], frota);
  if (S.relTab === 'usuarios') body = table([{ h: 'Funcionário', f: r => esc(r.u.nome) }, { h: 'Viagens', n: 1, f: r => r.n }, { h: 'Km rodados', n: 1, f: r => nf(r.km) }, { h: 'Abastecimentos', n: 1, f: r => r.na }, { h: 'Gasto', n: 1, f: r => brl(r.tot) }], porU);
  if (S.relTab === 'reembolso') body = table([{ h: 'Veículo', f: r => vehNome(r.v) }, { h: 'Registrado por', f: r => esc(r.u?.nome || 'Importação') }, { h: 'Viagens', n: 1, f: r => r.n }, { h: 'Período', f: r => r.de ? `${fd(r.de)} a ${fd(r.ate)}` : '—' }, { h: 'Km a serviço', n: 1, f: r => `<b class="mono">${nf(r.km)}</b>` }, { h: `Reembolso (${brl(VALOR_KM)}/km)`, n: 1, f: r => `<b class="mono">${brl(reembolso(r.km))}</b>` }, { h: 'Abastecimentos', n: 1, f: r => r.na }, { h: 'Total abastecido', n: 1, f: r => brl(r.tot) }, { h: 'Pago pelo funcionário', n: 1, f: r => brl(r.pago) }], reemb, MR ? 'Nenhuma viagem pendente de reembolso.' : 'Nenhuma viagem pendente neste período.') + (reemb.length ? `<div class="msg info" style="margin-top:10px"><span>Total a reembolsar por km: <b>${nf(reemb.reduce((s, r) => s + r.km, 0))} km × ${brl(VALOR_KM)} = ${brl(reembolso(reemb.reduce((s, r) => s + r.km, 0)))}</b></span></div>` : '') + '<p class="muted" style="font-size:12px;margin:10px 0 0">Ao baixar o PDF ou o Excel, o administrador escolhe entre só conferir e enviar para reembolso. O reembolso considera só os km; abastecimentos aparecem para conferência e não são somados. Km a serviço = soma de (km de chegada − km de saída) de cada viagem; o uso particular entre viagens não entra.</p>' + rEnvios();
  afterRender.relatorios = () => {
    ['ini', 'fim', 'vid', 'uid', 'prop'].forEach(k => { const el = $('#r-' + k); if (el) el.onchange = async () => { S.rel[k] = el.value; if (k === 'ini' || k === 'fim') { S.rel.ciclo = false; S.rel.reemb = false; } if (k === 'vid' || k === 'prop') S.rel.reemb = null; if (k === 'ini' && window.CLOUD) await CLOUD.ensureSince(el.value).catch(x => toast(x.message)); route(); }; });
    $$('[data-rt]').forEach(b => b.onclick = () => { S.relTab = b.dataset.rt; route(); });
    $$('[data-at]').forEach(b => b.onclick = () => { const n = new Date(); let i, f = today(); if (b.dataset.at === '7') i = isoDay(addDays(n, -6)); if (b.dataset.at === '30') i = isoDay(addDays(n, -29)); if (b.dataset.at === 'mes') i = isoDay(new Date(n.getFullYear(), n.getMonth(), 1)); if (b.dataset.at === 'ant') { i = isoDay(new Date(n.getFullYear(), n.getMonth() - 1, 1)); f = isoDay(new Date(n.getFullYear(), n.getMonth(), 0)); } Object.assign(S.rel, { ini: i, fim: f, ciclo: false, reemb: false }); route(); });
    $('#r-reemb')?.addEventListener('click', () => { Object.assign(S.rel, { ciclo: false, reemb: true }); route(); });
    bindEnvios();
    $('#r-ciclo')?.addEventListener('click', () => { S.rel.ciclo = true; const C = relCiclos().filter(c => c.ref); if (C.length) Object.assign(S.rel, { ini: C.map(c => c.ref.data).sort()[0], fim: today() }); route(); });
    $('#x-xlsx')?.addEventListener('click', () => baixarRel(exportXlsx)); $('#x-csv')?.addEventListener('click', exportCsv); $('#x-pdf')?.addEventListener('click', () => baixarRel(exportPdf));
  };
  const km = T.reduce((s, t) => s + t.km_chegada - t.km_saida, 0), tot = A.reduce((s, a) => s + a.total, 0);
  return `<section class="card"><form class="f" onsubmit="return false">
      <label class="fld">Data inicial<input id="r-ini" type="date" value="${MR ? '' : S.rel.ini}"></label><label class="fld">Data final<input id="r-fim" type="date" value="${MR ? '' : S.rel.fim}"></label>
      <label class="fld">Veículo<select id="r-vid"><option value="">Todos</option>${V.map(v => `<option value="${v.id}" ${S.rel.vid === v.id ? 'selected' : ''}>${esc(v.nome)} – ${esc(v.placa)}</option>`).join('')}</select></label>
      <label class="fld">Propriedade<select id="r-prop"><option value="">Todas</option>${Object.entries(PROP).map(([k, l]) => `<option value="${k}" ${S.rel.prop === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      ${isAdmin() ? `<label class="fld">Usuário<select id="r-uid"><option value="">Todos</option>${U.map(u => `<option value="${u.id}" ${S.rel.uid === u.id ? 'selected' : ''}>${esc(u.nome)}</option>`).join('')}</select></label>` : ''}
      <div class="w bar">${[['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias'], ['mes', 'Este mês'], ['ant', 'Mês anterior']].map(([k, l]) => `<button type="button" class="btn sm sec" data-at="${k}">${l}</button>`).join('')}<button type="button" class="btn sm ${S.rel.ciclo ? '' : 'sec'}" id="r-ciclo">Desde o último abastecimento</button>${temPart ? `<button type="button" class="btn sm ${MR ? '' : 'sec'}" id="r-reemb">Desde o último reembolso</button>` : ''}</div></form></section>
  ${MR ? `<div class="msg info">${ico('route')}<span>Desde o último reembolso: só viagens de veículos particulares ainda não enviadas${T.length ? `, de ${fd(T[0].data)} a ${fd(T[T.length - 1].data)}` : ''}.</span></div>` : enviadas.length ? `<div class="msg warn">${ico('alert')}<span>${enviadas.length} ${enviadas.length > 1 ? 'viagens deste período já foram enviadas' : 'viagem deste período já foi enviada'} para reembolso e ${enviadas.length > 1 ? 'ficam' : 'fica'} fora do total a reembolsar.</span></div>` : ''}
  ${C ? `<section class="card"><header><h2>Desde o último abastecimento</h2><span class="grow"></span><span class="muted" style="font-size:12px">cada veículo a partir do seu próprio último abastecimento · emitido em ${new Date().toLocaleString('pt-BR')}</span></header>
    ${table([{ h: 'Veículo', f: c => vehLabel(c.v) }, { h: 'Responsável', f: c => esc(DB.user(c.v.responsavel)?.nome || '—') }, { h: 'Último abastecimento', f: c => c.ref ? `${fd(c.ref.data)} ${esc(hhmm(c.ref.hora))}${c.ref.km != null ? ` · <span class="mono">${nf(c.ref.km)} km</span>` : ' · km não informada'}<div class="muted" style="font-size:12px">${nf(c.ref.litros, 2)} L · ${brl(c.ref.total)}${c.ref.posto ? ' · ' + esc(c.ref.posto) : ''}</div>` : '<span class="pill p-warn">Sem abastecimento: dados insuficientes para gerar o ciclo</span>' },
      { h: 'Viagens', n: 1, f: c => c.ref ? c.T.length : '—' }, { h: 'Km percorridos', n: 1, f: c => c.ref ? `<span class="mono">${nf(c.km)}</span>` : '—' }, { h: 'Abastecimentos', n: 1, f: c => c.ref ? c.A.length : '—' },
      { h: 'Última utilização', f: c => c.ult ? `${fd(c.ult.data)} · <span class="mono">${nf(c.ult.km_chegada)} km</span>` : c.ref ? '<span class="muted">nenhuma viagem após o abastecimento</span>' : '—' }, { h: 'Conflitos de km', f: c => particular(c.v) ? '<span class="muted">Não se aplica</span>' : c.ref ? (c.conflitos ? `<span class="pill p-warn">${c.conflitos}</span>` : '<span class="pill p-ok">0</span>') : '—' }], C, 'Nenhum veículo.')}
    <p class="muted" style="font-size:12px;margin:10px 0 0">As listas e as exportações abaixo (Excel, CSV e PDF) usam o ciclo de cada veículo, sem misturar veículos. Viagens no mesmo dia do abastecimento entram só se saíram depois do horário dele. Nada é estimado: km ausente aparece como não informada.</p></section>` : ''}
  <section class="kpis"><div class="kpi" style="--tone:var(--cyan)"><span class="k">Viagens</span><span class="v">${T.length}</span></div><div class="kpi" style="--tone:var(--cyan)"><span class="k">Km rodados</span><span class="v">${nf(km)}</span></div><div class="kpi" style="--tone:var(--warn)"><span class="k">Abastecimentos</span><span class="v">${A.length}</span></div><div class="kpi" style="--tone:var(--warn)"><span class="k">Gasto</span><span class="v">${brl0(tot)}</span></div></section>
  <section class="card"><div class="tabs" role="tablist">${Object.entries(tabs).map(([k, l]) => `<button role="tab" data-rt="${k}" class="${S.relTab === k ? 'on' : ''}">${l}</button>`).join('')}</div>${body}
  <header style="margin:16px 0 0;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
  ${inFrame ? `<div class="msg info" style="flex:1">${ico('file')}<span>Exportação para Excel (no layout "Controle de Utilização Veículo"), CSV no formato do sistema anterior e PDF ficam disponíveis na versão publicada do sistema. Este visualizador de demonstração bloqueia downloads.</span></div>` : `<div class="bar"><button class="btn" id="x-xlsx">${ico('file')}Exportar Excel</button><button class="btn sec" id="x-csv">Exportar CSV</button><button class="btn sec" id="x-pdf">Exportar PDF</button></div>`}
  </header></section>`;
}
// Ao baixar PDF/Excel com viagens pendentes, o administrador escolhe: só conferência (nada muda) ou enviar para reembolso (o relatório vira o marco).
async function baixarRel(exportar) {
  const nv = await versaoNova(); if (nv && recarrega(nv)) return;
  const P = relData().T.filter(t => DB.pendente(t)); if (!isAdmin() || !P.length) return exportar();
  const G = [...new Set(P.map(t => t.vehicle_id))].map(id => ({ v: DB.veh(id), T: P.filter(t => t.vehicle_id === id) }));
  dialog(`<div class="dh"><h2>Este relatório é para quê?</h2></div><div class="dialog-body">${G.map(g => `<p style="margin:0">${vehNome(g.v)}: ${g.T.length} ${g.T.length > 1 ? 'viagens' : 'viagem'}, ${nf(kmDe(g.T))} km, <b>${brl(reembolso(kmDe(g.T)))}</b></p>`).join('')}
    <p class="muted" style="margin:0;font-size:13px">Enviar para reembolso marca estas viagens como enviadas, e o próximo relatório começa depois delas. Se for engano, use Desfazer na aba Reembolso.</p><div id="rb-err"></div></div>
    <div class="dialog-foot"><button class="btn sec" id="c">Cancelar</button><button class="btn sec" id="rb-c">Só conferência</button><button class="btn" id="rb-e">Enviar para reembolso</button></div>`, d => {
    $('#c', d).onclick = closeDlg; $('#rb-c', d).onclick = () => { closeDlg(); exportar(); };
    $('#rb-e', d).onclick = async () => {
      const B = $$('button', d); B.forEach(b => b.disabled = true); const ids = [];
      try { for (const g of G) ids.push(await DB.enviarReembolso(g.v.id, g.T)); }
      catch (x) { if (!ids.length) { B.forEach(b => b.disabled = false); $('#rb-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; return; } toast(x.message); }
      closeDlg(); await baixarEnvios(ids, exportar); toast('Enviado para reembolso. O próximo relatório começa depois destas viagens.');
    };
  });
}
async function baixarEnvios(ids, exportar) { // relatório exatamente com as viagens e o valor por km dos envios
  try {
    if (window.CLOUD) await CLOUD.ensureSince(DB.envios().filter(e => ids.includes(e.id)).map(e => e.data_ini).sort()[0]);
    S.rel.envios = ids; await exportar();
  } catch (x) { toast('Falha ao gerar o relatório: ' + x.message); } finally { S.rel.envios = null; route(); }
}
function rEnvios() {
  const L = DB.envios().filter(e => { const v = DB.veh(e.vehicle_id); return v && DB.canSee(v) && (!S.rel.vid || v.id === S.rel.vid); }).sort((a, b) => b.criado_em.localeCompare(a.criado_em)); if (!L.length) return '';
  return `<h3 style="margin:18px 0 8px;font-size:15px">Envios para reembolso</h3>` + table([{ h: 'Enviado em', f: e => `${fdt(e.criado_em)}<div class="muted" style="font-size:12px">${esc(DB.user(e.criado_por)?.nome || '')}</div>` }, { h: 'Veículo', f: e => vehNome(DB.veh(e.vehicle_id)) }, { h: 'Período', f: e => `${fd(e.data_ini)} a ${fd(e.data_fim)}` }, { h: 'Viagens', n: 1, f: e => e.viagens }, { h: 'Km', n: 1, f: e => nf(e.km) }, { h: 'R$/km', n: 1, f: e => nf(e.valor_km, 2) }, { h: 'Total', n: 1, f: e => `<b>${brl(e.total)}</b>` },
    { h: '', f: e => e.desfeito_em ? `<span class="pill p-mute">Desfeito ${fdt(e.desfeito_em)}</span>` : `<span style="display:inline-flex;gap:6px">${inFrame ? '' : `<button class="btn sm sec" data-ep="${e.id}">PDF</button><button class="btn sm sec" data-ex="${e.id}">Excel</button>`}${isAdmin() ? `<button class="btn sm sec danger-t" data-ed="${e.id}">Desfazer</button>` : ''}</span>` }], L);
}
function bindEnvios() {
  $$('[data-ep]').forEach(b => b.onclick = () => baixarEnvios([b.dataset.ep], exportPdf)); $$('[data-ex]').forEach(b => b.onclick = () => baixarEnvios([b.dataset.ex], exportXlsx));
  $$('[data-ed]').forEach(b => b.onclick = () => { const e = DB.envios().find(x => x.id === b.dataset.ed); dialog(`<div class="dh"><h2>Desfazer este envio?</h2></div><div class="dialog-body"><p style="margin:0">${vehNome(DB.veh(e.vehicle_id))}: ${e.viagens} viagens, ${brl(e.total)}. As viagens voltam a aparecer como pendentes no próximo relatório.</p></div><div class="dialog-foot"><button class="btn sec" id="c">Cancelar</button><button class="btn" id="o">Desfazer envio</button></div>`, d => { $('#c', d).onclick = closeDlg; $('#o', d).onclick = async () => { try { await DB.desfazerReembolso(e.id); closeDlg(); toast('Envio desfeito. As viagens estão pendentes de novo.'); route(); } catch (x) { closeDlg(); toast(x.message); } }; }); });
}
// PDF: todo relatório (por período, desde o último abastecimento ou desde o último reembolso) sai no "Comprovante de Utilização do Veículo".
// O arquivo é gerado pronto, em A4 paisagem, sem a tela de impressão: assim a folha não depende da orientação escolhida no celular.
async function exportPdf() {
  const RB = !!S.rel.envios || modoReemb(), sec = secoesComprovante(RB ? 'reembolso' : S.rel.ciclo ? 'abastecimento' : 'periodo'); // lê os dados antes de qualquer espera
  if (!sec.length) return toast(RB ? 'Nenhuma viagem pendente de reembolso.' : S.rel.ciclo ? 'Nenhum veículo para exportar.' : 'Nenhum registro no período para exportar.');
  try { const d = await montaPdf(sec); dl(d.output('blob'), nomePdf(sec)); } catch (x) { console.error(x); toast('Não foi possível gerar o PDF. Verifique a conexão e tente de novo.'); }
}
const nomePdf = sec => { const P = sec.flatMap(s => [s.ini, s.fim]).filter(Boolean).sort(); return ['comprovante', sec.length === 1 ? sec[0].placa : 'veiculos', P.length ? `${P[0]}_${P[P.length - 1]}` : isoDay(new Date())].join('-').replace(/[^\w-]/g, '') + '.pdf'; };
let _pdfLibs; // biblioteca, fontes e logotipo só são baixados na primeira exportação
function pdfLibs() {
  const js = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = () => no(new Error('Falha ao carregar ' + s)); document.head.append(e); });
  const b64 = async u => { const r = await fetch(u); if (!r.ok) throw new Error('Falha ao carregar ' + u); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  return _pdfLibs ||= (async () => {
    const [light, regular, medium, logo] = await Promise.all([...['Roboto-Light.ttf', 'Roboto-Regular.ttf', 'Roboto-Medium.ttf', 'logo.png'].map(f => b64('assets/pdf/' + f)), js('assets/pdf/jspdf.umd.min.js').then(() => js('assets/pdf/jspdf.plugin.autotable.min.js'))]);
    return { light, regular, medium, logo };
  })().catch(x => { _pdfLibs = null; throw x; });
}
const txtPdf = s => String(s ?? '').normalize('NFC').replace(/→/g, '-').replace(/[^\s\x20-\x7e\u00a0-\u017f\u2013\u2014\u2018-\u201d\u2022\u2026\u20ac]/g, '').replace(/\s+/g, ' ').trim(); // só caracteres que a fonte embutida tem
async function montaPdf(sec) {
  const L = await pdfLibs(), d = new jspdf.jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4', compress: true });
  for (const f of ['light', 'regular', 'medium']) { d.addFileToVFS(f + '.ttf', L[f]); d.addFont(f + '.ttf', f, 'normal'); }
  const M = 23, W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), LW = W - 2 * M, FIM = H - 30, LH = 11.5;
  // [['Rótulo', 'valor'], …] em linha corrida, rótulo em negrito, quebrando dentro da largura; devolve a altura usada
  const rico = (pares, x, y, w, desenha) => {
    let cx = x, cy = y; d.setFontSize(8.5); d.setTextColor(34);
    pares.forEach(([k, v], i) => { const W2 = [...(k ? (txtPdf(k) + ':').split(' ').map(t => ['medium', t]) : []), ...txtPdf(v).split(' ').filter(Boolean).flatMap(t => { d.setFont('light'); return d.getTextWidth(t) > w ? d.splitTextToSize(t, w) : [t]; }).map(t => ['light', t])]; if (i) cx += 6;
      for (const [f, t] of W2) { d.setFont(f); const tw = d.getTextWidth(t); if (cx > x && cx + tw > x + w) { cx = x; cy += LH; } if (desenha) d.text(t, cx, cy); cx += tw + 2.2; } });
    return cy - y + LH;
  };
  sec.forEach((s, i) => {
    if (i) d.addPage('a4', 'landscape');
    const topo = M + 26 + 16, hInfo = rico(s.info, M, topo, LW, false), y0 = topo + hInfo;
    const cab = () => { d.addImage(L.logo, 'PNG', M, M, 26 * 969.7 / 160, 26, 'logo', 'FAST'); d.setFont('regular'); d.setFontSize(14); d.setTextColor(59, 63, 143); d.text('COMPROVANTE DE UTILIZAÇÃO DO VEÍCULO', M + 26 * 969.7 / 160 + 10, M + 18); rico(s.info, M, topo, LW, true); };
    let y = y0;
    if (!s.linhas) cab();
    else {
      d.autoTable({
        startY: y0, margin: { top: y0, left: M, right: M, bottom: H - FIM }, theme: 'grid', rowPageBreak: 'avoid', willDrawPage: cab,
        head: [['DATA', 'SAÍDA', 'CHEGADA', 'KM SAÍDA', 'KM CHEGADA', 'KM PERCORRIDO', 'ORIGEM / DESTINO', 'MOTORISTA / REGISTRADO POR', 'FINALIDADE', 'OBSERVAÇÃO']],
        body: s.linhas.length ? s.linhas.map(r => r.map(txtPdf)) : [[{ content: s.vazio, colSpan: 10, styles: { textColor: [170, 51, 51] } }]],
        styles: { font: 'light', fontStyle: 'normal', fontSize: 8.5, textColor: 34, lineColor: [214, 215, 230], lineWidth: .5, cellPadding: { vertical: 5, horizontal: 5 }, valign: 'middle', overflow: 'linebreak' },
        headStyles: { font: 'regular', fontStyle: 'normal', fontSize: 7.2, textColor: 130, fillColor: 255, lineWidth: { bottom: .5 }, valign: 'middle' },
        columnStyles: { 0: { cellWidth: 56 }, 1: { cellWidth: 42 }, 2: { cellWidth: 50 }, 3: { cellWidth: 48 }, 4: { cellWidth: 54 }, 5: { cellWidth: 66 }, 7: { cellWidth: 120 }, 8: { cellWidth: 95 }, 9: { cellWidth: 85 } }
      });
      y = d.lastAutoTable.finalY;
    }
    const caixa = (pares, pad = 6) => { const h = rico(pares, 0, 0, LW - 12, false) - LH + 8.5 + 2 * pad; if (y + h > FIM) { d.addPage('a4', 'landscape'); cab(); y = y0; } d.setDrawColor(214, 215, 230); d.setLineWidth(.5); d.rect(M, y, LW, h); rico(pares, M + 6, y + pad + 7.5, LW - 12, true); y += h; };
    if (!s.linhas) { d.setFont('light'); d.setFontSize(8.5); d.setTextColor(170, 51, 51); d.text(s.vazio, M, y + 10); }
    s.rodape.forEach(p => caixa(p));
    if (s.linhas) caixa([['', 'Responsável pelo veículo: ______________________________'], ['', 'Visto / liberação: ______________________________']], 14);
  });
  const n = d.getNumberOfPages(); for (let p = 1; p <= n; p++) { d.setPage(p); d.setFont('light'); d.setFontSize(8); d.setTextColor(119); d.text(`Página ${p} de ${n}`, W - M, H - 14, { align: 'right' }); }
  return d;
}
// Conteúdo do comprovante, um por veículo. marco: 'abastecimento' | 'reembolso' (só particulares) | 'periodo' (todos, no intervalo escolhido)
function secoesComprovante(marco) {
  const em = new Date().toLocaleString('pt-BR'), RB = marco === 'reembolso', PR = marco === 'periodo', R = RB || PR ? relData() : null, dia = e => fd(isoDay(new Date(e.criado_em)));
  const itens = R ? relVeiculos().filter(v => PR || S.rel.envios || particular(v)).map(v => { const T = R.T.filter(t => t.vehicle_id === v.id), A = PR ? R.A.filter(a => a.vehicle_id === v.id) : []; return { v, T, A, km: kmDe(T), ult: T[T.length - 1] }; }).filter(c => c.T.length || c.A.length) : relCiclos();
  return itens.map(c => {
    const v = c.v, p = particular(v), r = c.ref, id = [['Veículo', v.nome.toUpperCase()], ['Placa', v.placa]];
    if (!R && !r) return { placa: v.placa, info: [...id, ['Emitido em', em]], linhas: null, vazio: 'Sem abastecimento registrado: dados insuficientes para gerar o ciclo.', rodape: [] };
    const env = enviosRel().find(e => e.vehicle_id === v.id), ant = DB.envios().filter(e => e.vehicle_id === v.id && !e.desfeito_em && (!env || e.criado_em < env.criado_em)).sort((x, y) => y.criado_em.localeCompare(x.criado_em))[0];
    const ini = PR ? S.rel.ini : RB ? c.T[0].data : r.data, fim = PR ? S.rel.fim : c.ult?.data || r.data, prop = ['Propriedade', PROP[tipoProp(v)]];
    const info = R ? [...id, prop, p || RB ? ['Último reembolso', ant ? dia(ant) : 'nenhum anterior'] : 0, ['Período', `${fd(ini)} a ${fd(fim)}`], env ? ['Enviado para reembolso em', dia(env)] : 0, ['Emitido em', em]]
      : [...id, prop, ['Último abastecimento', `${fd(r.data)} às ${hhmm(r.hora)}`], ['KM no abastecimento', r.km != null ? r.km : 'não informada'], r.posto ? ['Posto', r.posto] : 0, ['Litros / valor', `${nf(r.litros, 2)} L / ${brl(r.total)}`], ['Emitido em', em]];
    return {
      placa: v.placa, ini, fim, info: info.filter(Boolean), vazio: PR ? 'Nenhuma viagem registrada no período.' : 'Nenhuma viagem registrada após o último abastecimento.',
      linhas: c.T.map(t => { const reg = t.usuario_texto || DB.user(t.user_id)?.usuario; return [fd(t.data), hhmm(t.hora_saida), hhmm(t.hora_chegada), t.km_saida, t.km_chegada, t.km_chegada - t.km_saida, t.origem_destino, (t.motorista || '') + (reg ? ` (reg.: ${reg})` : ''), t.finalidade, t.obs]; }),
      rodape: [[[PR ? 'Total de viagens no período' : `Total de viagens desde o ${marco}`, c.T.length], ['Total de KM percorridos', c.km + ' km'], RB || p ? ['Reembolso', txtReemb(v, c.T)] : 0].filter(Boolean),
        c.A?.length ? [['Abastecimentos no período', c.A.slice().sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora)).map(a => linhaAb({ ...a, hora: hhmm(a.hora) }).replace(/\.$/, '')).join('; ')], ['Total', brl(c.A.reduce((s, a) => s + Number(a.total || 0), 0))]] : 0,
        [['Última utilização registrada', c.ult ? `${fd(c.ult.data)} — KM ${c.ult.km_chegada}` : PR ? 'nenhuma viagem no período' : 'nenhuma viagem após o abastecimento']],
        PR && v.obs ? [['Observações do veículo', v.obs]] : 0].filter(Boolean)
    };
  });
}
const kmFinal = (v, I) => (particular(v) && I.map(o => o.t).filter(Boolean).pop()?.km_chegada) || DB.lastKm(v.id).km; // particular: da última viagem do relatório
const txtReemb = (v, T) => { const c = T.filter(contaReemb), f = T.length - c.length, km = kmDe(c), vk = valorRel(v); return `${km} km × ${brl(vk)} = ${brl(reembolso(km, vk))}${f ? ` (${f} já ${f > 1 ? 'enviadas' : 'enviada'}, fora do total)` : ''}`; };
const obsExport = (v, L) => [particular(v) || S.rel.envios ? `Veículo particular a serviço da Masters. Reembolso desta folha: ${txtReemb(v, L.map(o => o.t).filter(Boolean))}.` : '', v.obs].filter(Boolean).join(' '); // modelo oficial não tem campo próprio
function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
// Exportação no modelo original "Controle de Utilização Veículo" (assets/modelo-diario-de-bordo.xlsx):
// a planilha-modelo é preenchida célula a célula, preservando formatação; 19 linhas (4 a 22) por arquivo, como no sistema anterior.
const xmlEsc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function putCell(x, ref, v, num) {
  const re = new RegExp(`<c r="${ref}"( s="\\d+")?(?: t="\\w+")?\\s*(?:/>|>[\\s\\S]*?</c>)`);
  return x.replace(re, (_, st) => num ? `<c r="${ref}"${st || ''}><v>${v}</v></c>` : `<c r="${ref}"${st || ''} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`);
}
const serial = d => { const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - Date.UTC(1899, 11, 30)) / 864e5) : null; };
const linhaAb = a => `${fd(a.data)} — ${a.hora} — ${nf(a.litros, 2)} litros — R$ ${nf(a.total, 2)}.`;
function itensExport(t, a) { // viagens com seus abastecimentos na coluna J; abastecimentos avulsos em linha própria, em ordem cronológica
  const porT = new Map(); a.filter(x => x.trip_id && t.some(r => r.id === x.trip_id)).forEach(x => porT.set(x.trip_id, [...(porT.get(x.trip_id) || []), x]));
  const it = [...t.map(r => ({ k: r.data + (r.hora_saida || ''), t: r, f: porT.get(r.id) || [] })), ...a.filter(x => !(x.trip_id && porT.has(x.trip_id))).map(x => ({ k: x.data + x.hora, t: null, f: [x] }))];
  return it.sort((p, q) => p.k.localeCompare(q.k));
}
async function exportXlsx() {
  if (!window.JSZip) return toast('Biblioteca de Excel indisponível sem conexão.');
  try {
    const tpl = await (await fetch('assets/modelo-diario-de-bordo.xlsx')).arrayBuffer(), { T, A } = relData(), out = [];
    for (const v of relVeiculos()) {
      const I = itensExport(T.filter(x => x.vehicle_id === v.id), A.filter(x => x.vehicle_id === v.id)); if (!I.length) continue;
      const partes = Math.ceil(I.length / 19), lk = kmFinal(v, I);
      for (let p = 0; p < partes; p++) {
        const z = await JSZip.loadAsync(tpl); let x = await z.file('xl/worksheets/sheet1.xml').async('string'), soma = 0;
        x = putCell(x, 'A2', 'Veículo: ' + v.nome.toUpperCase()); x = putCell(x, 'C2', 'Placa: ' + v.placa); x = putCell(x, 'F2', 'Km Final: ' + (lk ?? ''));
        const pv = relPeriodo(v); x = putCell(x, 'G2', 'Data Início:  ' + fd(pv.ini)); x = putCell(x, 'I2', 'Data Final: ' + fd(pv.fim));
        x = putCell(x, 'J1', 'KM Troca Óleo:' + (v.km_troca_oleo ? ' ' + v.km_troca_oleo : '')); x = putCell(x, 'J2', 'Data Troca Óleo:' + (v.data_troca_oleo ? ' ' + fd(v.data_troca_oleo) : ''));
        const L = I.slice(p * 19, p * 19 + 19);
        L.forEach((o, i) => {
          const n = 4 + i, r = o.t;
          if (r) { const sd = serial(r.data); if (sd) x = putCell(x, 'A' + n, sd, 1); x = putCell(x, 'B' + n, r.km_saida, 1); x = putCell(x, 'C' + n, r.km_chegada, 1); soma += r.km_chegada - r.km_saida;
            [['D', r.hora_saida], ['E', r.hora_chegada], ['F', r.origem_destino], ['G', r.motorista], ['H', r.visto ? 'OK' : ''], ['I', r.finalidade]].forEach(([c, val]) => { if (val) x = putCell(x, c + n, val); }); }
          if (o.f.length) x = putCell(x, 'J' + n, o.f.map(linhaAb).join('\n'));
        });
        if (obsExport(v, L)) x = putCell(x, 'A24', 'Observações: ' + obsExport(v, L));
        x = x.replace('<f>SUM(C4:C22)</f><v>0</v>', `<v>${soma}</v>`); // Total = km rodados no bloco (não a soma das km de chegada)
        z.file('xl/worksheets/sheet1.xml', x);
        out.push([`diario-bordo-${S.rel.envios || modoReemb() ? 'reembolso-' + pv.ini + '_' + pv.fim : S.rel.ciclo ? 'desde-ultimo-abastecimento-' + pv.ini + '_' + pv.fim : S.rel.ini + '_' + S.rel.fim}-${v.placa.replace(/\W/g, '')}${partes > 1 ? '-parte' + (p + 1) : ''}.xlsx`, await z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })]);
      }
    }
    if (!out.length) return toast('Nenhum registro no período para exportar.');
    if (out.length === 1) return dl(out[0][1], out[0][0]);
    const zz = new JSZip(); out.forEach(([n, b]) => zz.file(n, b)); dl(await zz.generateAsync({ type: 'blob' }), (S.rel.envios || modoReemb() ? `diario-bordo-reembolso-${today()}.zip` : S.rel.ciclo ? `diario-bordo-desde-ultimo-abastecimento-${today()}.zip` : `diario-bordo-${S.rel.ini}_${S.rel.fim}.zip`));
    toast(`${out.length} planilhas geradas no .zip (uma por veículo e por bloco de 19 linhas).`);
  } catch (e) { toast('Falha ao exportar o Excel: ' + e.message); }
}
function exportCsv() { // mesmo layout do "Exportar CSV" do sistema anterior (reimportável); PROPRIEDADE vai no fim para não deslocar as colunas antigas
  const { T, A } = relData(), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const R = [['Veículo', 'Placa', 'DATA', 'KM SAÍDA', 'KM CHEGADA', 'HORA SAÍDA', 'HORA CHEGADA', 'ORIGEM / DESTINO', 'NOME MOTORISTA (legível)', 'VISTO MOTORISTA', 'FINALIDADE', 'USUÁRIO', 'KM RODADO', 'PROPRIEDADE', 'REEMBOLSO (R$)']];
  T.forEach(r => { const v = DB.veh(r.vehicle_id); R.push([v.nome, v.placa, fd(r.data), r.km_saida, r.km_chegada, r.hora_saida, r.hora_chegada, r.origem_destino, r.motorista, r.visto ? 'OK' : '', r.finalidade, r.usuario_texto, r.km_chegada - r.km_saida, PROP[tipoProp(v)], contaReemb(r) ? nf(reembolso(r.km_chegada - r.km_saida), 2) : '']); });
  R.push([], ['Abastecimentos'], ['Veículo', 'Placa', 'Data', 'Hora', 'KM', 'Posto', 'Combustível', 'Litros', 'R$/litro', 'Total', 'Obs.', 'Modalidade', 'Propriedade']);
  A.forEach(a => { const v = DB.veh(a.vehicle_id); R.push([v.nome, v.placa, fd(a.data), a.hora, a.km ?? '', a.posto, a.combustivel, a.litros, a.preco_litro, a.total, a.obs, a.modalidade === 'req' ? 'Requisição de combustível Masters' : a.modalidade === 'func' ? 'Abastecimento pago pelo Funcionário' : 'Avulso', PROP[tipoProp(v)]]); });
  dl(new Blob(['﻿' + R.map(l => l.map(q).join(';')).join('\r\n')], { type: 'text/csv' }), modoReemb() ? `diario-bordo-reembolso-${today()}.csv` : S.rel.ciclo ? `diario-bordo-desde-ultimo-abastecimento-${today()}.csv` : `diario-bordo-${S.rel.ini}-a-${S.rel.fim}.csv`);
}

/* ───────────── 6. Usuários ───────────── */
function rUsuarios() {
  afterRender.usuarios = () => {
    $('#nu').onclick = () => userDialog();
    $$('[data-edu]').forEach(b => b.onclick = () => userDialog(DB.user(b.dataset.edu)));
    $$('[data-xu]').forEach(b => b.onclick = () => { const u = DB.user(b.dataset.xu); confirmaExclusao({ titulo: 'Excluir usuário?', desc: `<b>${esc(u.nome)}</b> · usuário ${esc(u.usuario)} · ${u.papel === 'admin' ? 'Administrador' : 'Funcionário'}`, motivo: true, aviso: 'O acesso é bloqueado e a pessoa sai das listas. Viagens, abastecimentos e histórico dela continuam preservados.', ok: m => DB.delUser(u.id, m) }); });
  };
  return `<section class="card"><header><h2>Usuários</h2><span class="grow"></span><button class="btn" id="nu">${ico('plus')}Novo usuário</button></header>
  ${table([
    { h: 'Nome', f: u => `<b>${esc(u.nome)}</b>` }, { h: 'Usuário', f: u => `<span class="mono">${esc(u.usuario)}</span>` },
    { h: 'Perfil', f: u => u.papel === 'admin' ? `<span class="pill p-info">Administrador${u.opera_veiculos ? ' + operacional' : ''}</span>` : '<span class="pill p-mute">Funcionário</span>' },
    { h: 'Veículos autorizados', f: u => !operador(u) ? '<span class="muted">Não opera veículos</span>' : DB.vativos().filter(v => v.responsavel === u.id || (v.autorizados || []).includes(u.id)).map(v => `<span class="plate">${esc(v.placa)}</span>`).join(' ') || '—' },
    { h: 'Com veículo', f: u => { const x = DB.d.usage.find(z => z.user_id === u.id && z.status === 'ativa'); return x ? esc(DB.veh(x.vehicle_id).nome) : '—'; } },
    { h: 'Situação', f: u => u.ativo ? '<span class="pill p-ok">Ativo</span>' : '<span class="pill p-mute">Inativo</span>' },
    { h: '', f: u => `<span style="display:inline-flex;gap:6px">${window.CLOUD || u.papel !== 'admin' ? `<button class="btn sm sec" data-edu="${u.id}">Editar</button>` : ''}${u.id !== S.user.id ? `<button class="btn sm sec danger-t" data-xu="${u.id}">Excluir</button>` : ''}</span>` },
  ], DB.d.users.filter(u => !u.excluido_em))}
  <p class="muted" style="font-size:12px;margin:10px 0 0">Administrador exclusivamente administrativo (MASTERS) não opera veículos; administrador marcado como "também opera veículos" (RONAN) administra e usa o próprio veículo. O acesso é feito só com usuário e senha. O administrador define a senha inicial e pode redefini-la; cada pessoa pode trocá-la em "Alterar minha senha".</p></section>`;
}
function userDialog(u) {
  dialog(`<form id="uf"><div class="dh"><h2>${u ? 'Editar usuário' : 'Novo usuário'}</h2></div><div class="dialog-body">
    <label class="fld">Usuário (login)<input id="u-us" value="${esc(u?.usuario)}" ${u ? 'readonly' : ''} placeholder="Ex.: JOAO"></label>
    <label class="fld">Nome completo<input id="u-nm" value="${esc(u?.nome)}"></label>
    ${window.CLOUD ? `<label class="fld">${u ? 'Nova senha (deixe em branco para manter)' : 'Senha inicial'}<input id="u-pw" type="password" autocomplete="new-password"><span class="hint muted">Mínimo de 6 caracteres. O funcionário pode trocar depois em "Alterar minha senha".</span></label>` : ''}
    ${u?.papel === 'admin' ? `<label class="check"><input type="checkbox" id="u-op" ${u.opera_veiculos ? 'checked' : ''}> Também opera veículos (assume, registra viagens e abastecimentos)</label>` : ''}
    ${u && u.id !== S.user.id ? `<label class="check"><input type="checkbox" id="u-at" ${u.ativo ? 'checked' : ''}> Usuário ativo</label>` : u ? '' : '<p class="muted" style="margin:0;font-size:12px">Perfil: Funcionário. Autorize veículos em Alocação de veículos.</p>'}
    <div id="u-err"></div></div><div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn">Salvar</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#uf', d).onsubmit = async e => { e.preventDefault(); try { await DB.saveUser({ id: u?.id, usuario: $('#u-us').value, nome: $('#u-nm').value, ativo: u ? ($('#u-at') ? $('#u-at').checked : u.ativo) : true, senha: $('#u-pw')?.value || '', opera_veiculos: $('#u-op') ? $('#u-op').checked : undefined }); closeDlg(); toast('Usuário salvo.'); route(); } catch (x) { $('#u-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
  });
}

/* ───────────── 7. Liberações ───────────── */
function rLiberacoes() {
  const V = DB.vativos(), H = DB.d.usage.slice().sort((a, b) => b.inicio.localeCompare(a.inicio));
  afterRender.liberacoes = () => $$('[data-adm]').forEach(b => b.onclick = () => {
    const v = DB.veh(b.dataset.adm), u = DB.activeUse(v.id);
    dialog(`<form id="lf2"><div class="dh"><h2>Liberação administrativa</h2></div><div class="dialog-body">
      <p style="margin:0">${vehLabel(v)} está com <b>${esc(DB.user(u.user_id).nome)}</b> desde ${fdt(u.inicio)}.</p>
      <label class="fld">Justificativa (obrigatória)<textarea id="lj" rows="3" placeholder="Ex.: funcionário encerrou o expediente sem liberar o veículo."></textarea></label>
      <label class="check"><input type="checkbox" id="lc"> Confirmo a liberação. A operação ficará registrada na auditoria.</label><div id="l-err"></div></div>
      <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn danger">Liberar veículo</button></div></form>`, d => {
      $('#c', d).onclick = closeDlg;
      $('#lf2', d).onsubmit = async e => { e.preventDefault(); if (!$('#lc').checked) { $('#l-err').innerHTML = '<div class="msg err">Marque a confirmação.</div>'; return; } try { await DB.liberar(v.id, $('#lj').value.trim()); closeDlg(); toast('Veículo liberado e registrado na auditoria.'); route(); } catch (x) { $('#l-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; } };
    });
  });
  return `<section class="card"><header><h2>Situação dos veículos</h2></header>
  ${table([{ h: 'Veículo', f: v => `<b>${esc(v.nome)}</b>` }, { h: 'Modelo', f: v => esc(v.modelo) }, { h: 'Placa', f: v => `<span class="plate">${esc(v.placa)}</span>` },
    { h: 'Responsável no momento', f: v => esc(DB.user(DB.activeUse(v.id)?.user_id)?.nome || '—') }, { h: 'Situação', f: v => { const s = statusOf(v); return `<span class="pill ${s.cls}">${s.txt}</span>`; } },
    { h: 'Desde', f: v => fdt(DB.activeUse(v.id)?.inicio) || '—' }, { h: '', f: v => DB.activeUse(v.id) ? `<button class="btn sm danger" data-adm="${v.id}">${ico('key')}Liberar</button>` : '' }], V)}</section>
  <section class="card"><header><h2>Histórico de uso</h2></header>
  ${table([{ h: 'Veículo', f: u => vehLabel(DB.veh(u.vehicle_id)) }, { h: 'Funcionário', f: u => esc(DB.user(u.user_id)?.nome) }, { h: 'Início', f: u => fdt(u.inicio) }, { h: 'Fim', f: u => fdt(u.fim) || '—' },
    { h: 'Liberado por', f: u => u.status === 'ativa' ? '<span class="pill p-info">Em uso</span>' : esc(DB.user(u.liberado_por)?.nome || '') + (u.liberado_por && u.liberado_por !== u.user_id ? ' <span class="pill p-warn">Admin</span>' : '') }, { h: 'Justificativa', f: u => esc(u.justificativa) }], H)}</section>`;
}

/* ───────────── 8. Alocação ───────────── */
function rAlocacao() {
  const U = DB.d.users.filter(operador), H = DB.d.audit.filter(a => a.acao === 'ALOCACAO');
  afterRender.alocacao = () => $$('[data-save]').forEach(b => b.onclick = async () => {
    const vid = b.dataset.save, box = b.closest('.veh');
    try { await DB.alocar(vid, $('select', box).value, $$('input[type=checkbox]:checked', box).map(c => c.value)); toast('Alocação salva.'); route(); } catch (x) { toast(x.message); }
  });
  return `<div class="msg info">${ico('shield')}<span>O responsável padrão e os autorizados podem assumir o veículo. Uso simultâneo é bloqueado: um veículo só pode estar com uma pessoa por vez. MASTERS não aparece nas opções.</span></div>
  <div class="fleet" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))">${DB.vativos().map(v => { const s = statusOf(v); return `<article class="veh">
    <div class="row"><b>${esc(v.nome)}</b><span class="plate">${esc(v.placa)}</span></div><div><span class="pill ${s.cls}">${s.txt}${s.u ? ' · ' + esc(DB.user(s.u.user_id)?.nome) : ''}</span></div>
    <label class="fld">Responsável padrão<select>${['<option value="">Sem responsável (remover atribuição)</option>', ...U.map(u => `<option value="${u.id}" ${v.responsavel === u.id ? 'selected' : ''}>${esc(u.nome)}</option>`)].join('')}</select></label>
    <div style="display:grid;gap:4px"><span class="muted" style="font-size:12px;font-weight:600">Também autorizados</span>${U.map(u => `<label class="check"><input type="checkbox" value="${u.id}" ${(v.autorizados || []).includes(u.id) ? 'checked' : ''}> ${esc(u.nome)}</label>`).join('')}</div>
    <div class="bar"><button class="btn sm" data-save="${v.id}">Salvar alocação</button></div></article>`; }).join('')}</div>
  <section class="card"><header><h2>Histórico de alocações</h2></header>${table([{ h: 'Quando', f: a => fdt(a.em) }, { h: 'Por', f: a => esc(DB.user(a.user_id)?.nome || a.user_id) }, { h: 'Alteração', f: a => esc(a.detalhes) }], H, 'Nenhuma alteração de alocação registrada ainda.')}</section>`;
}

/* ───────────── Importação (layout do sistema anterior) ───────────── */
function csvLer(txt) { // mesmo parser do sistema anterior: separador ";", aspas duplas
  const L = []; let l = [], c = '', q = false;
  for (let i = 0; i < txt.length; i++) { const ch = txt[i]; if (ch === '"') { if (q && txt[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (ch === ';' && !q) { l.push(c); c = ''; } else if ((ch === '\n' || ch === '\r') && !q) { if (ch === '\r' && txt[i + 1] === '\n') i++; l.push(c); L.push(l); l = []; c = ''; } else c += ch; }
  l.push(c); L.push(l); return L;
}
const impData = v => { if (typeof v === 'number') { const d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); } v = String(v || '').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/); return m ? `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const impNum = v => { if (typeof v === 'number') return v; v = String(v ?? '').trim(); if (!v) return null; if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); const n = Number(v); return Number.isFinite(n) ? n : null; };
const impHora = v => { if (typeof v === 'number') { const m = Math.round(v * 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; } return String(v ?? '').trim(); };
const hhmm = h => { const m = String(h ?? '').trim().match(/^(\d{1,2}):(\d{2})/); return m ? m[1].padStart(2, '0') + ':' + m[2] : String(h ?? '').trim(); };
const numK = v => v == null || v === '' ? '' : String(Number(v));
const chaveViagem = (r, placa) => [npl(placa), r.data, numK(r.km_saida), numK(r.km_chegada), hhmm(r.hora_saida), hhmm(r.hora_chegada), String(r.origem_destino ?? '').trim(), String(r.motorista ?? '').trim()].join('|').toLowerCase();
const chaveAb = (a, placa) => [npl(placa), a.data, hhmm(a.hora), numK(a.km), String(a.posto ?? '').trim(), numK(a.total)].join('|').toLowerCase();
function acharUsuario(rec) { // vincula ao funcionário pelo USUÁRIO, pelo nome completo ou pelo primeiro nome (somente se for único)
  const U = DB.d.users.filter(u => u.papel !== 'admin' && u.ativo !== false);
  const ut = npl(String(rec.usuario_texto || '').split('@')[0]), mo = npl(rec.motorista), p1 = npl(String(rec.motorista || '').trim().split(/\s+/)[0]);
  if (ut) { const u = U.find(u => u.usuario === ut); if (u) return u; }
  if (mo) { const u = U.find(u => npl(u.nome) === mo || u.usuario === mo); if (u) return u; }
  if (p1.length >= 3) { const c = U.filter(u => u.usuario === p1 || npl(String(u.nome).split(/\s+/)[0]) === p1); if (c.length === 1) return c[0]; }
  return null;
}

function parseCsvAntigo(text) {
  const rows = csvLer(text.replace(/^﻿/, '')); let sec = 'v'; const V = [], A = [], rej = [];
  rows.forEach((row, i) => {
    const c = row.map(x => String(x ?? '').trim()), ln = i + 1; if (!c.some(Boolean)) return;
    if (c[0] === 'Abastecimentos') { sec = 'a'; return; }
    if (c[0] === 'Veículo' || c[0] === 'DATA' || c[0] === 'Data') return;
    if (sec === 'v') {
      if (c.length < 12) return rej.push({ ln, tipo: 'Viagem', motivo: 'Linha com menos de 12 colunas', raw: c.join(' | ') });
      V.push({ ln, veiculo: c[0], placa: c[1], data: impData(c[2]), km_saida: impNum(c[3]), km_chegada: impNum(c[4]), hora_saida: c[5], hora_chegada: c[6], origem_destino: c[7], motorista: c[8], visto: /^(OK|SIM|TRUE|1)$/i.test(c[9]), finalidade: c[10], usuario_texto: c[11] });
    } else {
      if (c.length < 10) return rej.push({ ln, tipo: 'Abastecimento', motivo: 'Linha com menos de 10 colunas', raw: c.join(' | ') });
      const m = (c[11] || '').toLowerCase(), cb = ['Gasolina', 'Etanol', 'Diesel', 'GNV', 'Outro'].find(x => npl(c[6]).startsWith(npl(x))) || 'Outro', cbObs = c[6] && npl(c[6]) !== npl(cb) ? `Combustível no arquivo: ${c[6]}` : '';
      A.push({ ln, veiculo: c[0], placa: c[1], data: impData(c[2]), hora: c[3], km: impNum(c[4]), posto: c[5], combustivel: cb, litros: impNum(c[7]), preco_litro: impNum(c[8]), total: impNum(c[9]), obs: [c[10], cbObs].filter(Boolean).join(' · '), modalidade: m.includes('requisição') ? 'req' : m.includes('funcionário') ? 'func' : 'avulso' });
    }
  });
  return { V, A, rej };
}
const RX_AB = /(\d{1,2}\/\d{1,2}\/\d{2,4})\s*[—–-]\s*(\d{1,2}:\d{2})\s*[—–-]\s*([\d.,]+)\s*litros?\s*[—–-]\s*R\$\s*([\d.,]+)/gi;
function parseXlsxModelo(wb) { // planilha "Controle de Utilização Veículo": A2 veículo, C2 placa, cabeçalho na linha 3, abastecimentos na coluna J
  const V = [], A = [], rej = [];
  for (const nm of wb.SheetNames) {
    const g = XLSX.utils.sheet_to_json(wb.Sheets[nm], { header: 1, raw: true, defval: '' });
    const veiculo = String(g[1]?.[0] || '').replace(/^Ve[ií]culo:\s*/i, '').trim(), placa = String(g[1]?.[2] || '').replace(/^Placa:\s*/i, '').trim();
    const hi = g.findIndex(r => String(r[0]).trim().toUpperCase() === 'DATA'); if (hi < 0) { rej.push({ ln: '-', tipo: 'Planilha', motivo: `Aba "${nm}" sem cabeçalho DATA / KM SAÍDA`, raw: '' }); continue; }
    for (let i = hi + 1; i < g.length; i++) {
      const r = g[i], ln = `${nm}!${i + 1}`, jt = String(r[9] ?? '').trim(), a0 = A.length;
      if (jt) { let m, ok = 0; RX_AB.lastIndex = 0;
        while ((m = RX_AB.exec(jt))) { ok++; const litros = impNum(m[3]), total = impNum(m[4]); A.push({ ln: ln + ' (J)', veiculo, placa, data: impData(m[1]), hora: m[2].padStart(5, '0'), km: null, posto: '', combustivel: 'Outro', litros, preco_litro: litros > 0 ? Math.round(total / litros * 1000) / 1000 : null, total, obs: 'Importado da coluna ABASTECIMENTO', modalidade: 'avulso' }); }
        if (!ok) rej.push({ ln: ln + ' (J)', tipo: 'Abastecimento', motivo: 'Texto fora do padrão "dd/mm/aaaa — hh:mm — N litros — R$ V."', raw: jt });
      }
      if (!r.slice(0, 9).some(x => String(x).trim())) continue;
      const data = impData(r[0]); if (!data && (String(r[1]).trim() === '' || impNum(r[1]) == null)) continue; // linhas de total/observação
      for (let j = a0; j < A.length; j++) A[j].tripLn = ln;
      V.push({ ln, veiculo, placa, data, km_saida: impNum(r[1]), km_chegada: impNum(r[2]), hora_saida: impHora(r[3]), hora_chegada: impHora(r[4]), origem_destino: String(r[5]).trim(), motorista: String(r[6]).trim(), visto: /^(OK|SIM|X|TRUE|1)$/i.test(String(r[7]).trim()), finalidade: String(r[8]).trim(), usuario_texto: '' });
    }
  }
  return { V, A, rej };
}
function classify({ V, A, rej }, modo = 'tudo') {
  const byPl = p => DB.d.vehicles.find(v => npl(v.placa) === npl(p)), out = [];
  const exT = new Set(), exA = new Set(), seen = new Set();
  DB.d.trips.forEach(t => { exT.add(chaveViagem(t, DB.veh(t.vehicle_id)?.placa)); if (t.chave_import) exT.add(t.chave_import); });
  DB.d.fuelings.forEach(a => { exA.add(chaveAb(a, DB.veh(a.vehicle_id)?.placa)); if (a.chave_import) exA.add(a.chave_import); });
  if (modo === 'v') { A = []; rej = rej.filter(r => r.tipo !== 'Abastecimento'); }
  if (modo === 'a') { V = V.filter(r => A.some(a => a.tripLn === r.ln)); rej = rej.filter(r => r.tipo !== 'Viagem'); }
  rej.forEach(r => out.push({ ...r, st: 'rejeitado' }));
  for (const r of V) {
    const v = byPl(r.placa) || DB.d.vehicles.find(x => !npl(r.placa) && npl(x.nome) === npl(r.veiculo)); const base = { ln: r.ln, tipo: 'Viagem', raw: `${r.placa || r.veiculo} · ${fd(r.data)} · ${r.km_saida ?? '?'} → ${r.km_chegada ?? '?'} · ${r.origem_destino}`, rec: r, v };
    if (!r.data) { out.push({ ...base, st: 'rejeitado', motivo: 'Data inválida' }); continue; }
    if (r.km_saida == null || r.km_chegada == null) { out.push({ ...base, st: 'rejeitado', motivo: 'KM de saída ou chegada ausente' }); continue; }
    if (r.km_chegada < r.km_saida) { out.push({ ...base, st: 'rejeitado', motivo: 'KM de chegada menor que a de saída' }); continue; }
    if ([r.hora_saida, r.hora_chegada].some(h => h && !/^\d{1,2}:\d{2}/.test(h))) { out.push({ ...base, st: 'rejeitado', motivo: 'Hora fora do formato hh:mm' }); continue; }
    if (!v) { out.push({ ...base, st: 'conflitante', motivo: `Placa "${r.placa}" sem veículo cadastrado. Cadastre o veículo antes de importar.` }); continue; }
    const k = chaveViagem(r, v.placa);
    if (exT.has(k)) { out.push({ ...base, st: 'existente', motivo: 'Já está no sistema' }); continue; }
    if (seen.has(k)) { out.push({ ...base, st: 'duplicado', motivo: 'Repetida dentro do arquivo' }); continue; }
    seen.add(k);
    const sem = DB.d.trips.find(t => t.vehicle_id === v.id && t.data === r.data && t.km_saida === r.km_saida);
    if (sem) { out.push({ ...base, st: 'conflitante', motivo: `Já existe viagem deste veículo em ${fd(r.data)} saindo com ${nf(r.km_saida)} km, com dados diferentes.` }); continue; }
    out.push({ ...base, st: 'novo', motivo: 'Será importada' });
  }
  if (modo === 'a') { const lv = new Map(out.filter(r => r.tipo === 'Viagem').map(r => [r.ln, r])); out.length = 0; rej.forEach(r => out.push({ ...r, st: 'rejeitado' })); S._tripRows = lv; } else S._tripRows = new Map(out.filter(r => r.tipo === 'Viagem').map(r => [r.ln, r]));
  for (const a of A) {
    const tr = a.tripLn ? S._tripRows.get(a.tripLn) : null;
    const v = byPl(a.placa), base = { ln: a.ln, tipo: 'Abastecimento', raw: `${a.placa} · ${fd(a.data)} ${a.hora}${a.km != null ? ' · ' + nf(a.km) + ' km' : ''}${a.posto ? ' · ' + a.posto : ''} · ${a.total != null ? brl(a.total) : '?'} · ${a.litros ?? '?'} L`, rec: a, v, trip: tr && tr.v ? { key: chaveViagem(tr.rec, tr.v.placa), rec: tr.rec, st: tr.st } : null };
    if (!a.data) { out.push({ ...base, st: 'rejeitado', motivo: 'Data inválida' }); continue; }
    if (!/^\d{1,2}:\d{2}/.test(a.hora || '')) { out.push({ ...base, st: 'rejeitado', motivo: 'Hora ausente ou fora do formato hh:mm' }); continue; }
    if (!(a.total > 0) || !(a.preco_litro > 0) || !(a.litros > 0)) { out.push({ ...base, st: 'rejeitado', motivo: 'Valor, preço ou litros inválidos' }); continue; }
    if (!v) { out.push({ ...base, st: 'conflitante', motivo: `Placa "${a.placa}" sem veículo cadastrado.` }); continue; }
    const k = chaveAb(a, v.placa);
    if (exA.has(k)) { out.push({ ...base, st: 'existente', motivo: 'Já está no sistema' }); continue; }
    if (seen.has(k)) { out.push({ ...base, st: 'duplicado', motivo: 'Repetido dentro do arquivo' }); continue; }
    seen.add(k); out.push({ ...base, st: 'novo', motivo: 'Será importado' + (base.trip ? ' e ligado à viagem da mesma linha' : '') });
  }
  out.forEach(r => { if (r.rec) r.u = acharUsuario(r.tipo === 'Viagem' ? r.rec : r.trip?.rec || {}); });
  return out;
}
const ST = { novo: ['p-ok', 'Novo'], existente: ['p-mute', 'Existente'], duplicado: ['p-cyan', 'Duplicado'], conflitante: ['p-warn', 'Conflitante'], rejeitado: ['p-crit', 'Rejeitado'] };
const imp1 = () => { const P = S.importPreview; if (P) P.rows = classify(P.parsed, S.impModo || 'tudo'); };
function rImportacao() {
  const P = S.importPreview, R = S.importResult, cnt = (k, t) => P ? P.rows.filter(r => r.st === k && (!t || r.tipo === t)).length : 0;
  const semResp = P ? P.rows.filter(r => r.st === 'novo' && !r.u).length : 0, ondeGrava = window.CLOUD ? 'no <b>banco oficial</b>' : 'na <b>base de demonstração</b>';
  afterRender.importacao = () => {
    $$('input[name=imp-modo]').forEach(i => i.onchange = () => { S.impModo = i.value; imp1(); route(); });
    $('#imp-res-x')?.addEventListener('click', () => { S.importResult = null; route(); });
    $('#imp-file').onchange = async e => {
      const fs = [...(e.target.files || [])]; e.target.value = ''; if (!fs.length) return;
      try {
        const parsed = { V: [], A: [], rej: [] };
        for (const f of fs) {
          const p = /\.xlsx?$/i.test(f.name) ? (window.XLSX ? parseXlsxModelo(XLSX.read(await f.arrayBuffer(), { type: 'array' })) : (() => { throw Error('Leitor de Excel indisponível sem conexão.'); })()) : parseCsvAntigo(await f.text());
          const tag = fs.length > 1 ? f.name.replace(/\.\w+$/, '') + ' · ' : '';
          ['V', 'A', 'rej'].forEach(k => p[k].forEach(r => parsed[k].push({ ...r, ln: tag + r.ln, tripLn: r.tripLn ? tag + r.tripLn : undefined })));
        }
        if (!parsed.V.length && !parsed.A.length && !parsed.rej.length) throw Error('Não encontrei viagens ou abastecimentos no layout do Diário de Bordo.');
        const datas = [...parsed.V, ...parsed.A].map(r => r.data).filter(Boolean).sort();
        if (window.CLOUD && datas.length) { toast('Conferindo com o histórico do banco…'); await CLOUD.ensureSince(datas[0]); } // duplicidade contra todo o período do arquivo, não só os últimos 90 dias
        S.importResult = null; S.importPreview = { nome: fs.length > 1 ? `${fs.length} arquivos` : fs[0].name, parsed }; imp1(); route();
      } catch (x) { toast(x.message); }
    };
    $('#imp-ok')?.addEventListener('click', () => dialog(`<div class="dh"><h2>Confirmar importação?</h2></div><div class="dialog-body"><p>Serão gravados ${ondeGrava}: <b>${cnt('novo', 'Viagem')}</b> viagens e <b>${cnt('novo', 'Abastecimento')}</b> abastecimentos novos.</p><p>Existentes, duplicados, conflitantes e rejeitados <b>não</b> serão gravados nem alterados. Nenhum registro existente é sobrescrito.</p>${semResp ? `<div class="msg warn">${semResp} registro(s) sem funcionário correspondente ficarão vinculados ao administrador (importação). Veículo, motorista e demais dados do arquivo são preservados.</div>` : ''}</div><div class="dialog-foot"><button class="btn sec" id="c">Cancelar</button><button class="btn" id="o">Importar</button></div>`, d => { $('#c', d).onclick = closeDlg; $('#o', d).onclick = async () => { closeDlg(); toast('Gravando…'); try { S.importResult = await doImport(); } catch (x) { S.importResult = { erros: [x.message], tv: 0, ta: 0, iv: 0, ia: 0 }; } S.importPreview = null; route(); }; }));
    $('#imp-cancel')?.addEventListener('click', () => { S.importPreview = null; route(); });
  };
  return `<section class="card"><header><h2>Importar arquivo do Diário de Bordo</h2></header>
    <div class="grid g2">
      <div style="display:grid;gap:10px;align-content:start">
        <p style="margin:0">Aceita os mesmos arquivos do sistema anterior, sem mudar o formato:</p>
        <ul style="margin:0;padding-left:18px;display:grid;gap:4px"><li><b>CSV</b> gerado em "Exportar CSV" (separador ponto e vírgula, seções de viagens e de abastecimentos).</li><li><b>Planilha Excel</b> "Controle de Utilização Veículo" (veículo em A2, placa em C2, cabeçalho DATA / KM SAÍDA na linha 3, viagens nas linhas seguintes e abastecimentos na coluna ABASTECIMENTO no formato "dd/mm/aaaa — hh:mm — N litros — R$ V."). Pode enviar vários arquivos de uma vez (partes 1, 2, 3…).</li></ul>
        <p class="muted" style="margin:0;font-size:12px">Nada é gravado antes da sua confirmação. Duplicidade é verificada pela mesma chave do sistema anterior: placa, data, km de saída e chegada, horários, origem/destino e motorista.</p>
        <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:14px"><span class="muted" style="font-weight:600">Importar:</span>${[['tudo', 'Viagens e abastecimentos'], ['v', 'Só viagens'], ['a', 'Só abastecimentos']].map(([k, l]) => `<label class="check"><input type="radio" name="imp-modo" value="${k}" ${(S.impModo || 'tudo') === k ? 'checked' : ''}> ${l}</label>`).join('')}</div>
        <label class="btn" style="justify-self:start">${ico('upload')}Selecionar arquivo(s)<input id="imp-file" type="file" multiple accept=".csv,.xlsx,.xls,text/csv" hidden></label>
      </div>
      <div class="tw"><table><thead><tr><th>Seção</th><th>Colunas preservadas</th></tr></thead><tbody>
        <tr><td>Viagens</td><td style="font-size:12px">Veículo; Placa; DATA; KM SAÍDA; KM CHEGADA; HORA SAÍDA; HORA CHEGADA; ORIGEM / DESTINO; NOME MOTORISTA (legível); VISTO MOTORISTA; FINALIDADE; USUÁRIO; KM RODADO</td></tr>
        <tr><td>Abastecimentos</td><td style="font-size:12px">Veículo; Placa; Data; Hora; KM; Posto; Combustível; Litros; R$/litro; Total; Obs.; Modalidade</td></tr>
        <tr><td>Planilha</td><td style="font-size:12px">DATA, KM SAÍDA, KM CHEGADA, HORA SAÍDA, HORA CHEGADA, ORIGEM / DESTINO, NOME MOTORISTA, VISTO MOTORISTA, FINALIDADE, ABASTECIMENTO</td></tr></tbody></table></div>
    </div></section>
  ${R ? `<section class="card"><header><h2>Resultado da importação</h2><span class="grow"></span><button class="btn sec sm" id="imp-res-x">Fechar</button></header>
    <div class="kpis" style="margin-bottom:10px"><div class="kpi"><span class="k">Viagens gravadas</span><span class="v">${R.tv}</span></div><div class="kpi"><span class="k">Abastecimentos gravados</span><span class="v">${R.ta}</span></div><div class="kpi"><span class="k">Ignorados (já existiam)</span><span class="v">${R.iv + R.ia}</span></div><div class="kpi"><span class="k">Erros</span><span class="v">${R.erros.length}</span></div></div>
    ${R.erros.length ? `<div class="msg err"><div>${R.erros.map(esc).join('<br>')}</div></div>` : '<div class="msg ok">Importação concluída sem erros. Reimportar o mesmo arquivo não duplica registros.</div>'}</section>` : ''}
  ${P ? `<section class="card"><header><h2>Prévia · ${esc(P.nome)}</h2><span class="grow"></span><button class="btn sec" id="imp-cancel">Descartar</button><button class="btn" id="imp-ok" ${cnt('novo') ? '' : 'disabled'}>${ico('check')}Importar ${cnt('novo')} novos</button></header>
    <div class="kpis" style="margin-bottom:14px">${Object.entries(ST).map(([k, [c, l]]) => `<div class="kpi"><span class="k"><span class="pill ${c}">${l}</span></span><span class="v">${cnt(k)}</span></div>`).join('')}</div>
    ${P.rows.some(r => r.tipo === 'Abastecimento' && /\(J\)/.test(r.ln)) ? '<div class="msg info" style="margin-bottom:10px">Abastecimentos da coluna ABASTECIMENTO da planilha trazem só data, hora, litros e valor. KM, posto e combustível não existem nesse texto e ficam em branco ("Outro"), sem dados inventados.</div>' : ''}
    ${table([{ h: 'Linha', f: r => `<span class="mono">${esc(r.ln)}</span>` }, { h: 'Tipo', f: r => esc(r.tipo) }, { h: 'Situação', f: r => `<span class="pill ${ST[r.st][0]}">${ST[r.st][1]}</span>` }, { h: 'Registro', f: r => esc(r.raw) }, { h: 'Responsável', f: r => r.st !== 'novo' ? '' : r.u ? esc(r.u.nome) : '<span class="pill p-warn">sem correspondência</span>' }, { h: 'Motivo', f: r => esc(r.motivo) }], P.rows)}</section>` : ''}`;
}
function doImport() {
  const P = S.importPreview; let nv = 0, na = 0; const ids = new Map(DB.d.trips.map(t => [t.chave_import || chaveViagem(t, DB.veh(t.vehicle_id)?.placa), t.id]));
  for (const r of [...P.rows.filter(x => x.st === 'novo' && x.tipo === 'Viagem'), ...P.rows.filter(x => x.st === 'novo' && x.tipo !== 'Viagem')]) {
    const u = r.u;
    if (r.tipo === 'Viagem') { const id = uid(); ids.set(chaveViagem(r.rec, r.v.placa), id); DB.d.trips.push({ id, chave_import: chaveViagem(r.rec, r.v.placa), vehicle_id: r.v.id, user_id: u?.id || null, data: r.rec.data, hora_saida: r.rec.hora_saida, hora_chegada: r.rec.hora_chegada, km_saida: r.rec.km_saida, km_chegada: r.rec.km_chegada, origem_destino: r.rec.origem_destino, motorista: r.rec.motorista, finalidade: r.rec.finalidade, visto: r.rec.visto, usuario_texto: r.rec.usuario_texto, origem: 'importacao', criado_em: new Date().toISOString() }); nv++; }
    else { DB.d.fuelings.push({ id: uid(), chave_import: chaveAb(r.rec, r.v.placa), vehicle_id: r.v.id, user_id: u?.id || null, trip_id: r.trip ? ids.get(r.trip.key) || null : null, data: r.rec.data, hora: r.rec.hora, km: r.rec.km, posto: r.rec.posto, combustivel: r.rec.combustivel, litros: r.rec.litros, preco_litro: r.rec.preco_litro, total: r.rec.total, modalidade: r.rec.modalidade, obs: r.rec.obs, origem: 'importacao', criado_em: new Date().toISOString() }); na++; }
  }
  DB.audit('IMPORTACAO', 'importacao', '', `${P.nome}: ${nv} viagens e ${na} abastecimentos importados; ${P.rows.length - nv - na} não gravados.`); DB.save();
  toast(`Importação concluída: ${nv} viagens e ${na} abastecimentos.`); return { tv: nv, ta: na, iv: 0, ia: 0, erros: [] };
}

/* ───────────── Recuperação de acesso (administradores) ───────────── */
function rAcessos() {
  if (!window.CLOUD) return '<section class="card"><div class="msg info">A recuperação de acesso funciona somente no sistema oficial.</div></section>';
  const P = DB.d.acessos || [], ab = P.filter(r => r.status === 'aberta'), K = DB.d.codigos || [], q = npl(S.recBusca || '');
  const U = DB.d.users.filter(u => u.ativo && !u.excluido_em && (!q || npl(u.nome).includes(q) || u.usuario.includes(q)));
  const stc = c => c.usado_em ? ['p-ok', 'Utilizado'] : c.revogado_em ? ['p-mute', 'Revogado'] : new Date(c.expira_em) < new Date() ? ['p-mute', 'Expirado'] : ['p-warn', 'Pendente'];
  const gerar = (u, pedido) => dialog(`<form id="gf"><div class="dh"><h2>Gerar código para ${esc(u.nome)}</h2></div><div class="dialog-body">
      <div class="msg warn">${ico('shield')}<span>Confirme a identidade antes de entregar o código (pessoalmente ou por um telefone que você já conhece). Um código novo invalida o anterior que ainda estiver pendente.</span></div>
      <label class="fld">Como a identidade foi confirmada (opcional)<input id="g-vf" maxlength="300"></label><div id="g-err"></div></div>
      <div class="dialog-foot"><button type="button" class="btn sec" id="c">Cancelar</button><button class="btn">Gerar código</button></div></form>`, d => {
    $('#c', d).onclick = closeDlg;
    $('#gf', d).onsubmit = async e => {
      e.preventDefault();
      try {
        const r = await CLOUD.gerarCodigo({ user_id: u.id, pedido_id: pedido?.id || null, verificacao: $('#g-vf', d).value });
        dialog(`<div class="dh"><h2>Código de recuperação</h2></div><div class="dialog-body"><p style="margin:0">Entregue a <b>${esc(u.nome)}</b> (usuário <b class="mono">${esc(u.usuario)}</b>):</p><p class="mono" style="font-size:30px;margin:0;letter-spacing:2px;user-select:all">${esc(r.codigo)}</p><p class="muted" style="margin:0;font-size:13px">Válido até ${fdt(r.expira_em)}, uso único. Ele aparece só agora e não fica gravado. Na tela de login, a pessoa toca em "Esqueci minha senha", informa usuário, código e a nova senha.</p></div><div class="dialog-foot"><button class="btn" id="c">Fechar</button></div>`, d2 => { $('#c', d2).onclick = () => { closeDlg(); route(); }; });
      } catch (x) { $('#g-err').innerHTML = `<div class="msg err">${esc(x.message)}</div>`; }
    };
  });
  afterRender.acessos = () => {
    $('#rb')?.addEventListener('input', e => { S.recBusca = e.target.value; const pos = e.target.selectionStart; route(); const i = $('#rb'); i.focus(); i.setSelectionRange(pos, pos); });
    $$('[data-gc]').forEach(b => b.onclick = () => gerar(DB.user(b.dataset.gc)));
    $$('[data-gp]').forEach(b => b.onclick = () => { const r = P.find(x => String(x.id) === b.dataset.gp), u = DB.user(r.user_id); if (!u) { toast('Nenhum usuário cadastrado corresponde a este pedido. Localize a pessoa na busca acima.'); return; } gerar(u, r); });
    $$('[data-rp]').forEach(b => b.onclick = async () => { try { await CLOUD.recusarPedido(Number(b.dataset.rp)); toast('Pedido recusado.'); route(); } catch (x) { toast(x.message); } });
    $$('[data-rv]').forEach(b => b.onclick = async () => { try { await CLOUD.revogarCodigo(Number(b.dataset.rv)); toast('Código revogado.'); route(); } catch (x) { toast(x.message); } });
  };
  const st = { aberta: ['p-warn', 'Aguardando'], atendida: ['p-ok', 'Atendido'], recusada: ['p-mute', 'Recusado'] };
  return `<section class="card"><header><h2>Gerar código de recuperação</h2></header>
    <label class="fld" style="max-width:360px">Localizar funcionário (nome ou usuário)<input id="rb" value="${esc(S.recBusca || '')}" placeholder="Ex.: Eccleston" autocomplete="off"></label>
    ${table([{ h: 'Nome', f: u => `<b>${esc(u.nome)}</b>` }, { h: 'Usuário', f: u => `<span class="mono">${esc(u.usuario)}</span>` }, { h: 'Código pendente', f: u => { const c = K.find(c => c.user_id === u.id && stc(c)[1] === 'Pendente'); return c ? `até ${fdt(c.expira_em)}` : '—'; } }, { h: '', f: u => `<button class="btn sm" data-gc="${u.id}">Gerar código</button>` }], U.slice(0, 30), 'Ninguém encontrado.')}</section>
  <section class="card"><header><h2>Pedidos dos funcionários</h2><span class="grow"></span><span class="pill ${ab.length ? 'p-warn' : 'p-ok'}">${ab.length ? ab.length + ' aguardando' : 'Nenhum pendente'}</span></header>
  ${table([{ h: 'Pedido em', f: r => `<span class="mono">${fdt(r.criado_em)}</span>` }, { h: 'Informado', f: r => `<b>${esc(r.nome_informado)}</b><div class="muted mono" style="font-size:12px">${esc(r.usuario_informado)}</div>` }, { h: 'Contato', f: r => esc(r.contato) }, { h: 'Cadastro', f: r => { const u = DB.user(r.user_id); return u ? esc(u.nome) : '<span class="pill p-warn">não encontrado</span>'; } }, { h: 'Situação', f: r => `<span class="pill ${st[r.status][0]}">${st[r.status][1]}</span>${r.resolucao ? `<div class="muted" style="font-size:12px">${esc(r.resolucao)}</div>` : ''}` }, { h: '', f: r => r.status === 'aberta' ? `<span style="display:inline-flex;gap:6px"><button class="btn sm" data-gp="${r.id}">Gerar código</button><button class="btn sm sec" data-rp="${r.id}">Recusar</button></span>` : '' }], P, 'Nenhum pedido até agora.')}</section>
  <section class="card"><header><h2>Códigos gerados</h2></header>
  ${table([{ h: 'Funcionário', f: c => esc(DB.user(c.user_id)?.nome || '') }, { h: 'Gerado por', f: c => esc(DB.user(c.criado_por)?.nome || '') }, { h: 'Gerado em', f: c => `<span class="mono">${fdt(c.criado_em)}</span>` }, { h: 'Validade', f: c => `<span class="mono">${fdt(c.expira_em)}</span>` }, { h: 'Utilizado em', f: c => c.usado_em ? `<span class="mono">${fdt(c.usado_em)}</span>` : '—' }, { h: 'Tentativas erradas', n: 1, f: c => c.tentativas }, { h: 'Situação', f: c => { const [k, l] = stc(c); return `<span class="pill ${k}">${l}</span>`; } }, { h: '', f: c => stc(c)[1] === 'Pendente' ? `<button class="btn sm sec danger-t" data-rv="${c.id}">Revogar</button>` : '' }], K, 'Nenhum código gerado ainda.')}
  <p class="muted" style="font-size:12px;margin:10px 0 0">O código fica guardado só como hash, vale 2 horas, funciona uma vez e é revogado após 5 tentativas erradas. A recuperação troca apenas a senha; viagens, abastecimentos e histórico não mudam. Tudo fica na Auditoria.</p></section>`;
}

/* ───────────── Auditoria ───────────── */
function rAuditoria() {
  return `<section class="card"><header><h2>Registro de operações</h2><span class="grow"></span><span class="muted" style="font-size:12px">${DB.d.audit.length} eventos</span></header>
  ${table([{ h: 'Quando', f: a => `<span class="mono">${fdt(a.em)}</span>` }, { h: 'Usuário', f: a => esc(DB.user(a.user_id)?.nome || a.user_id) }, { h: 'Ação', f: a => `<span class="pill ${/ADMIN|IMPORT/.test(a.acao) ? 'p-warn' : 'p-info'}">${esc(a.acao.replace(/_/g, ' ').toLowerCase())}</span>` }, { h: 'Detalhes', f: a => esc(a.detalhes) }], DB.d.audit.slice(0, 200))}
  <p class="muted" style="font-size:12px;margin:10px 0 0">Na versão oficial, a auditoria é gravada pelo próprio banco (gatilhos no Supabase), inclusive o estado antes e depois de cada alteração, e só o administrador pode consultá-la.</p></section>`;
}

/* ───────────── Atualização do app ───────────── */
// Aba ou app instalado que fica aberto continua no código antigo. Compara com a versão publicada ao voltar para a tela, a cada 30 min e antes de exportar.
async function versaoNova() {
  if (inFrame) return null;
  try { const r = await fetch('index.html', { cache: 'no-store' }), v = r.ok && (await r.text()).match(/app\.js\?v=([\d-]+)/)?.[1]; return v && v > APP_VERSAO ? v : null; } catch { return null; }
}
function recarrega(v) { // uma tentativa por versão, para nunca entrar em laço
  try { if (sessionStorage.getItem('atualizou') === v) return false; sessionStorage.setItem('atualizou', v); } catch { return false; }
  location.reload(); return true;
}
async function confereVersao() {
  const v = await versaoNova(); if (!v) return;
  if (['painel', 'relatorios'].includes(S.route) && !$('#dlg').open && recarrega(v)) return; // telas sem digitação: atualiza sozinho
  if (!$('#nova-v')) { const b = document.createElement('button'); b.id = 'nova-v'; b.className = 'toast'; b.style.cssText = 'border:0;font:inherit;text-align:left;cursor:pointer'; b.textContent = 'Há uma versão nova do app. Toque para atualizar.'; b.onclick = () => location.reload(); $('#toast').append(b); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') confereVersao(); });
setInterval(() => { if (document.visibilityState === 'visible') confereVersao(); }, 18e5);

/* ───────────── Início ───────────── */
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
(async function boot() {
  if (window.CLOUD) { // modo oficial: aguarda a verificação da sessão antes de decidir entre login e aplicativo
    $('#demoBand').hidden = true;
    $('#root').innerHTML = `<div style="min-height:80vh;display:grid;place-items:center;color:var(--muted)">Verificando acesso…</div>`;
    CLOUD.install(); DB.d = { users: [], vehicles: [], trips: [], fuelings: [], usage: [], audit: [] };
    try { S.user = await CLOUD.start(); } catch (x) { S.user = null; toast(x.message); }
    return S.user ? renderShell() : renderLogin();
  }
  DB.load();
  { const id = store.get(SESSION_KEY); S.user = DB.d.users.find(u => u.id === id && u.ativo) || null; }
  S.user ? renderShell() : renderLogin();
})();
