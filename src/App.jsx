import { useState, useEffect, useRef } from "react";
import {
  Droplet, Leaf, Check, RotateCcw, ChevronLeft, ChevronRight, ChefHat,
  TrendingUp, User, Flame, Lock, Minus, Plus, Sparkles, AlertTriangle,
  Salad, CupSoda, Soup, Sunrise, X, Pencil,
} from "lucide-react";

/* ============ Conteúdo estático do protocolo ============ */
const PHASES = {
  1: { id: 1, nome: "Reset", dias: [1, 2], cor: "#2F5744", corSuave: "#E3EEE6", resumo: "Cortar sódio e reduzir a origem do inchaço" },
  2: { id: 2, nome: "Diuréticos naturais", dias: [3, 4, 5], cor: "#D98A93", corSuave: "#FBE7EA", resumo: "Chás, potássio e intestino em equilíbrio" },
  3: { id: 3, nome: "Consolidação", dias: [6, 7], cor: "#B8863A", corSuave: "#F3E9D2", resumo: "Rotina fixa para manter o resultado" },
};
function faseDoDia(dia) {
  if (dia <= 2) return PHASES[1];
  if (dia <= 5) return PHASES[2];
  return PHASES[3];
}
const TOTAL_DIAS = 7;

const TAREFAS_POR_FASE = {
  1: [
    { id: "agua-acordar", label: "Beber 1 copo de água assim que acordar" },
    { id: "sem-ultraprocessado", label: "Não comer ultraprocessados hoje" },
    { id: "trocar-bebida", label: "Trocar refrigerante por água ou chá" },
    { id: "meta-agua", label: "Bater a meta de água do dia" },
  ],
  2: [
    { id: "cha-diuretico", label: "Tomar 1 chá diurético (verde, hibisco ou cavalinha)" },
    { id: "potassio", label: "Incluir 1 alimento rico em potássio" },
    { id: "fibra", label: "Incluir fibra em 1 refeição" },
    { id: "sem-adocante", label: "Evitar adoçante artificial hoje" },
  ],
  3: [
    { id: "rotina-manha", label: "Água + chá em jejum, no mesmo horário" },
    { id: "caminhada", label: "Caminhada leve de 20 minutos" },
    { id: "sono", label: "Dormir de 7 a 8 horas" },
    { id: "registro", label: "Anotar como o corpo está se sentindo hoje" },
  ],
};

const OBJETIVOS = [
  { id: "inchaco", label: "Reduzir o inchaço" },
  { id: "energia", label: "Ter mais energia" },
  { id: "confianca", label: "Voltar a confiar no meu corpo" },
];

const RECEITAS = [
  { id: 1, fase: 1, nome: "Água saborizada de pepino e hortelã", tempo: "5 min", icon: CupSoda, beneficio: "Aumenta sua hidratação, o que ajuda o corpo a parar de reter líquido por desidratação", ingredientes: ["1L de água gelada", "1/2 pepino em rodelas", "Folhas de hortelã", "Rodelas de limão"], modo: ["Coloque tudo em uma jarra.", "Deixe na geladeira por pelo menos 1 hora.", "Beba ao longo do dia."] },
  { id: 2, fase: 1, nome: "Suco verde de couve, limão e gengibre", tempo: "8 min", icon: Sunrise, beneficio: "Combina hidratação com fibra da couve, apoiando o intestino logo pela manhã", ingredientes: ["2 folhas de couve", "1 limão", "1 pedaço pequeno de gengibre", "200ml de água"], modo: ["Bata tudo no liquidificador.", "Coe se preferir mais leve.", "Tome em jejum."] },
  { id: 3, fase: 2, nome: "Chá gelado de hibisco com limão", tempo: "10 min", icon: CupSoda, beneficio: "Leve efeito diurético, com respaldo em estudos para reduzir retenção de líquido", ingredientes: ["2 colheres de flor de hibisco", "500ml de água quente", "Rodelas de limão", "Gelo"], modo: ["Infusione o hibisco na água quente por 5 min.", "Coe e deixe esfriar.", "Sirva com gelo e limão."] },
  { id: 4, fase: 2, nome: "Salada de folhas, abacate e limão", tempo: "10 min", icon: Salad, beneficio: "Rica em potássio, que ajuda a equilibrar o sódio e é um dos mecanismos mais sólidos contra o inchaço", ingredientes: ["Folhas verdes à vontade", "1/2 abacate", "Suco de limão", "Azeite e sal a gosto"], modo: ["Monte as folhas no prato.", "Adicione o abacate em fatias.", "Tempere com limão e azeite."] },
  { id: 5, fase: 2, nome: "Overnight oats com chia e banana", tempo: "5 min + geladeira", icon: Sunrise, beneficio: "A fibra melhora o funcionamento do intestino, reduzindo especificamente o inchaço abdominal", ingredientes: ["4 colheres de aveia", "1 colher de chia", "1 banana amassada", "200ml de leite ou bebida vegetal"], modo: ["Misture tudo em um pote.", "Leve à geladeira de um dia para o outro.", "Consuma no café da manhã."] },
  { id: 6, fase: 3, nome: "Sopa leve de legumes com gengibre", tempo: "25 min", icon: Soup, beneficio: "Refeição leve à noite, o que ajuda a não inchar por excesso de sódio e gordura no jantar", ingredientes: ["Abobrinha, cenoura e chuchu", "1 pedaço de gengibre", "Caldo de legumes caseiro", "Sal a gosto"], modo: ["Refogue os legumes picados.", "Cubra com o caldo e cozinhe até amolecer.", "Bata parcialmente para dar cremosidade."] },
];

const CHAS = [
  { nome: "Chá verde", efeito: "Leve efeito diurético e termogênico", dose: "2 a 4 xícaras/dia" },
  { nome: "Chá de hibisco", efeito: "Ajuda a reduzir retenção de líquido", dose: "1 a 2 xícaras/dia" },
  { nome: "Chá de cavalinha", efeito: "Diurético natural clássico", dose: "1 xícara, 1 a 2x/dia" },
];
const AVISOS = [
  "O efeito é principalmente sobre líquido retido, não sobre gordura.",
  "Evite chá verde à noite — a cafeína pode atrapalhar o sono.",
  "Gestantes, hipertensas e pessoas com problema renal devem usar diuréticos naturais só com orientação profissional.",
];

const STORAGE_KEY = "desincha-app-v2";

function diaVazio() { return { tarefas: {}, aguaMl: 0 }; }
function estadoInicial() {
  const dias = {};
  for (let d = 1; d <= TOTAL_DIAS; d++) dias[d] = diaVazio();
  return { perfil: null, diaAtivo: 1, dias };
}

/* ============ Componentes visuais ============ */
function AnelDuplo({ pctFora, pctDentro, corFora, corDentro, tamanho = 132, children }) {
  const r1 = tamanho / 2 - 8;
  const r2 = r1 - 16;
  const c1 = 2 * Math.PI * r1;
  const c2 = 2 * Math.PI * r2;
  return (
    <div style={{ position: "relative", width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r1} stroke="#E3EEE6" strokeWidth={8} fill="none" />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r1} stroke={corFora} strokeWidth={8} fill="none"
          strokeDasharray={c1} strokeDashoffset={c1 - (c1 * Math.min(100, pctFora)) / 100}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.5s ease" }} />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r2} stroke="#FBE7EA" strokeWidth={8} fill="none" />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r2} stroke={corDentro} strokeWidth={8} fill="none"
          strokeDasharray={c2} strokeDashoffset={c2 - (c2 * Math.min(100, pctDentro)) / 100}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.5s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        {children}
      </div>
    </div>
  );
}

export default function ProtocoloDesinchaPremium() {
  const [estado, setEstado] = useState(null);
  const [aba, setAba] = useState("hoje");
  const [passoOnboarding, setPassoOnboarding] = useState(0);
  const [form, setForm] = useState({ nome: "", peso: "", objetivo: null });
  const [receitaAberta, setReceitaAberta] = useState(null);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [upsellClicado, setUpsellClicado] = useState(false);
  const [erroSalvar, setErroSalvar] = useState(false);
  const primeiraCarga = useRef(true);

  // Carrega os dados salvos no navegador assim que o app abre
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setEstado({ ...estadoInicial(), ...parsed });
      } else {
        setEstado(estadoInicial());
      }
    } catch (e) {
      setEstado(estadoInicial());
    }
  }, []);

  // Salva os dados no navegador sempre que algo mudar
  useEffect(() => {
    if (!estado) return;
    if (primeiraCarga.current) { primeiraCarga.current = false; return; }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
      setErroSalvar(false);
    } catch (e) {
      setErroSalvar(true);
    }
  }, [estado]);

  if (!estado) {
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F4F7F3", fontFamily: "Manrope, sans-serif", color: "#2F5744" }}>Carregando…</div>;
  }

  const semPerfil = !estado.perfil;
  const perfil = estado.perfil || { nome: "", peso: null, objetivo: null };
  const metaAgua = perfil.peso ? Math.round(perfil.peso * 35) : 2000;
  const diaAtivo = estado.diaAtivo;
  const fase = faseDoDia(diaAtivo);
  const tarefas = TAREFAS_POR_FASE[fase.id];
  const diaDados = estado.dias[diaAtivo] || diaVazio();
  const concluidas = tarefas.filter((t) => diaDados.tarefas[t.id]).length;
  const pctTarefas = Math.round((concluidas / tarefas.length) * 100);
  const pctAgua = Math.round((diaDados.aguaMl / metaAgua) * 100);

  function atualizarDia(dia, patch) {
    setEstado((prev) => ({ ...prev, dias: { ...prev.dias, [dia]: { ...prev.dias[dia], ...patch } } }));
  }
  function toggleTarefa(taskId) {
    atualizarDia(diaAtivo, { tarefas: { ...diaDados.tarefas, [taskId]: !diaDados.tarefas[taskId] } });
  }
  function ajustarAgua(delta) {
    atualizarDia(diaAtivo, { aguaMl: Math.max(0, diaDados.aguaMl + delta) });
  }
  function irParaDia(d) {
    if (d < 1 || d > TOTAL_DIAS) return;
    setEstado((prev) => ({ ...prev, diaAtivo: d }));
  }
  function salvarPerfil() {
    const p = parseFloat(String(form.peso).replace(",", "."));
    setEstado((prev) => ({
      ...prev,
      perfil: { nome: form.nome.trim() || "Você", peso: isNaN(p) || p <= 0 ? null : p, objetivo: form.objetivo },
    }));
    setPassoOnboarding(0);
    setEditandoPerfil(false);
  }
  function reiniciarProtocolo() {
    setEstado((prev) => ({ ...prev, diaAtivo: 1, dias: estadoInicial().dias }));
  }

  // stats
  let diasCompletos = 0, aguaTotal = 0, sequencia = 0, quebrouSequencia = false;
  for (let d = 1; d <= TOTAL_DIAS; d++) {
    const dd = estado.dias[d];
    const f = faseDoDia(d);
    const done = TAREFAS_POR_FASE[f.id].filter((t) => dd.tarefas[t.id]).length === TAREFAS_POR_FASE[f.id].length;
    if (done) diasCompletos++;
    if (done && !quebrouSequencia) sequencia++; else if (!done) quebrouSequencia = true;
    aguaTotal += dd.aguaMl;
  }

  const saudacao = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  })();

  /* ============ Onboarding ============ */
  if (semPerfil || editandoPerfil) {
    const passos = ["nome", "peso", "objetivo"];
    const passoAtual = passos[passoOnboarding];
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(160deg, #2F5744, #1F3A2D)", fontFamily: "Manrope, sans-serif", display: "flex", flexDirection: "column", padding: 24 }}>
        <FontImports />
        <div style={{ display: "flex", gap: 6, marginBottom: 32, marginTop: 8 }}>
          {passos.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 999, background: i <= passoOnboarding ? "#F3E9D2" : "rgba(255,255,255,0.25)" }} />
          ))}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 400, margin: "0 auto", width: "100%" }}>
          <Leaf size={28} color="#F3E9D2" style={{ marginBottom: 16 }} />
          {passoAtual === "nome" && (
            <>
              <h1 className="fraunces" style={{ fontSize: 30, color: "#fff", margin: "0 0 8px" }}>Como podemos te chamar?</h1>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 24 }}>Vamos personalizar seu protocolo de 7 dias.</p>
              <input autoFocus value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                placeholder="Seu nome" className="focusable"
                style={{ padding: "16px 18px", borderRadius: 16, border: "none", fontSize: 17, background: "rgba(255,255,255,0.12)", color: "#fff" }} />
            </>
          )}
          {passoAtual === "peso" && (
            <>
              <h1 className="fraunces" style={{ fontSize: 30, color: "#fff", margin: "0 0 8px" }}>Qual seu peso?</h1>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 24 }}>Usamos isso só para calcular sua meta de água. Pode pular.</p>
              <input autoFocus inputMode="decimal" value={form.peso} onChange={(e) => setForm((f) => ({ ...f, peso: e.target.value }))}
                placeholder="Ex: 68 (kg)" className="focusable"
                style={{ padding: "16px 18px", borderRadius: 16, border: "none", fontSize: 17, background: "rgba(255,255,255,0.12)", color: "#fff" }} />
            </>
          )}
          {passoAtual === "objetivo" && (
            <>
              <h1 className="fraunces" style={{ fontSize: 30, color: "#fff", margin: "0 0 8px" }}>Qual seu maior objetivo agora?</h1>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 24 }}>Vamos adaptar suas mensagens ao longo do protocolo.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {OBJETIVOS.map((o) => (
                  <button key={o.id} onClick={() => setForm((f) => ({ ...f, objetivo: o.id }))}
                    style={{ textAlign: "left", padding: "16px 18px", borderRadius: 16, border: form.objetivo === o.id ? "2px solid #F3E9D2" : "1.5px solid rgba(255,255,255,0.2)", background: form.objetivo === o.id ? "rgba(243,233,210,0.15)" : "rgba(255,255,255,0.06)", color: "#fff", fontSize: 15, fontWeight: 600 }}>
                    {o.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, maxWidth: 400, margin: "0 auto", width: "100%" }}>
          {passoOnboarding > 0 && (
            <button onClick={() => setPassoOnboarding((p) => p - 1)} style={{ width: 52, borderRadius: 16, border: "1.5px solid rgba(255,255,255,0.25)", background: "none", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={20} /></button>
          )}
          {passoOnboarding < passos.length - 1 ? (
            <button onClick={() => setPassoOnboarding((p) => p + 1)} disabled={passoAtual === "nome" && !form.nome.trim()}
              style={{ flex: 1, padding: "16px 0", borderRadius: 16, border: "none", background: "#F3E9D2", color: "#2F5744", fontWeight: 700, fontSize: 15, opacity: passoAtual === "nome" && !form.nome.trim() ? 0.5 : 1 }}>Continuar</button>
          ) : (
            <button onClick={salvarPerfil} disabled={!form.objetivo}
              style={{ flex: 1, padding: "16px 0", borderRadius: 16, border: "none", background: "#F3E9D2", color: "#2F5744", fontWeight: 700, fontSize: 15, opacity: !form.objetivo ? 0.5 : 1 }}>Começar protocolo</button>
          )}
        </div>
      </div>
    );
  }

  /* ============ App principal ============ */
  return (
    <div style={{ minHeight: "100vh", background: "#F4F7F3", fontFamily: "Manrope, sans-serif", color: "#1F2E24", display: "flex", flexDirection: "column" }}>
      <FontImports />

      {receitaAberta && <ReceitaModal receita={receitaAberta} onClose={() => setReceitaAberta(null)} />}

      <main style={{ flex: 1, padding: "0 0 100px", maxWidth: 480, margin: "0 auto", width: "100%" }}>
        {aba === "hoje" && (
          <div className="fade" key={diaAtivo}>
            <div style={{ background: "linear-gradient(135deg, #2F5744, #3E6E56)", padding: "28px 22px 60px", borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, marginBottom: 4 }}>{saudacao},</div>
                  <div className="fraunces" style={{ color: "#fff", fontSize: 24, fontWeight: 600 }}>{perfil.nome}</div>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#F3E9D2" }}>
                  <Flame size={18} />
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, color: "rgba(255,255,255,0.7)", fontSize: 12 }}>
                <span className="mono">Dia {diaAtivo} de {TOTAL_DIAS}</span>
                <span>·</span>
                <span>Sequência de {sequencia} {sequencia === 1 ? "dia" : "dias"}</span>
              </div>
            </div>

            <div style={{ margin: "-42px 20px 0", background: "#fff", borderRadius: 24, padding: 20, boxShadow: "0 12px 30px rgba(31,46,36,0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                <span className="mono" style={{ fontSize: 11, color: fase.cor, background: fase.corSuave, padding: "5px 14px", borderRadius: 999, fontWeight: 700 }}>FASE {fase.id} · {fase.nome.toUpperCase()}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <AnelDuplo pctFora={pctTarefas} pctDentro={pctAgua} corFora="#2F5744" corDentro="#D98A93">
                  <span className="fraunces" style={{ fontSize: 26, fontWeight: 700 }}>{diaAtivo}</span>
                  <span style={{ fontSize: 10, color: "#6B7B70" }}>dia {diaAtivo}/7</span>
                </AnelDuplo>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                  <LegendaAnel cor="#2F5744" label="Tarefas" valor={`${concluidas}/${tarefas.length}`} />
                  <LegendaAnel cor="#D98A93" label="Água" valor={`${pctAgua}%`} />
                </div>
              </div>
            </div>

            <div style={{ padding: "18px 20px 0" }}>
              <Cartao titulo="Água de hoje" icon={<Droplet size={16} color="#2F5744" />} extra={<span className="mono" style={{ fontSize: 12, color: "#6B7B70" }}>{diaDados.aguaMl}ml / {metaAgua}ml</span>}>
                <div style={{ height: 14, borderRadius: 999, background: "#E3EEE6", overflow: "hidden", marginBottom: 14 }}>
                  <div style={{ height: "100%", width: `${Math.min(100, pctAgua)}%`, background: "linear-gradient(90deg, #9FC5AE, #2F5744)", borderRadius: 999, transition: "width 0.4s ease" }} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => ajustarAgua(-250)} style={{ width: 44, height: 44, borderRadius: 12, border: "1.5px solid #E3EEE6", background: "#F4F7F3", display: "flex", alignItems: "center", justifyContent: "center" }}><Minus size={16} /></button>
                  <button onClick={() => ajustarAgua(250)} style={{ flex: 1, height: 44, borderRadius: 12, border: "none", background: "#2F5744", color: "#fff", fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}><Plus size={16} /> 250ml</button>
                </div>
              </Cartao>

              <Cartao titulo="Tarefas do dia" icon={<Check size={16} color="#2F5744" />} extra={<span className="mono" style={{ fontSize: 12, color: fase.cor }}>{pctTarefas}%</span>}>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {tarefas.map((t) => {
                    const feito = !!diaDados.tarefas[t.id];
                    return (
                      <button key={t.id} onClick={() => toggleTarefa(t.id)} style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "12px 14px", borderRadius: 14, border: feito ? `1.5px solid ${fase.cor}` : "1.5px solid #E3EEE6", background: feito ? fase.corSuave : "#fff" }}>
                        <span style={{ width: 22, height: 22, borderRadius: 7, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: feito ? fase.cor : "#F4F7F3", border: feito ? "none" : "1.5px solid #E3EEE6" }}>
                          {feito && <Check size={14} color="#fff" strokeWidth={3} />}
                        </span>
                        <span style={{ fontSize: 13.5, textDecoration: feito ? "line-through" : "none", opacity: feito ? 0.65 : 1 }}>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </Cartao>

              {(() => {
                const receita = RECEITAS.find((r) => r.fase === fase.id);
                if (!receita) return null;
                const Icon = receita.icon;
                return (
                  <button onClick={() => setReceitaAberta(receita)} style={{ width: "100%", textAlign: "left", background: "#fff", borderRadius: 20, padding: 16, border: "1px solid #E3EEE6", display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: fase.corSuave, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={22} color={fase.cor} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, color: "#6B7B70", marginBottom: 2 }}>Receita sugerida para hoje</div>
                      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{receita.nome}</div>
                      <div style={{ fontSize: 11, color: fase.cor, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>✦ {receita.beneficio}</div>
                    </div>
                    <ChevronRight size={18} color="#9AA79E" style={{ flexShrink: 0 }} />
                  </button>
                );
              })()}

              {diaAtivo < TOTAL_DIAS ? (
                <div style={{ marginBottom: 20 }}>
                  {pctTarefas < 100 && (
                    <p style={{ fontSize: 12, color: "#6B7B70", textAlign: "center", margin: "0 0 10px" }}>
                      Ainda faltam {tarefas.length - concluidas} {tarefas.length - concluidas === 1 ? "tarefa" : "tarefas"} hoje — tudo bem avançar mesmo assim.
                    </p>
                  )}
                  <button onClick={() => irParaDia(diaAtivo + 1)} style={{ width: "100%", padding: "16px 0", borderRadius: 16, border: "none", background: "#2F5744", color: "#fff", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    Avançar para o Dia {diaAtivo + 1} <ChevronRight size={18} />
                  </button>
                  {diaAtivo > 1 && (
                    <button onClick={() => irParaDia(diaAtivo - 1)} style={{ width: "100%", padding: "10px 0", marginTop: 8, borderRadius: 12, border: "none", background: "none", color: "#6B7B70", fontWeight: 600, fontSize: 12.5 }}>
                      Voltar para o Dia {diaAtivo - 1}
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ marginBottom: 20, background: "#E3EEE6", borderRadius: 16, padding: 18, textAlign: "center" }}>
                  <div className="fraunces" style={{ fontSize: 17, color: "#2F5744", marginBottom: 4 }}>Você completou os 7 dias!</div>
                  <p style={{ fontSize: 12.5, color: "#3A4A40", margin: "0 0 12px" }}>Veja seu resumo completo na aba Progresso.</p>
                  <button onClick={() => irParaDia(diaAtivo - 1)} style={{ background: "none", border: "none", color: "#2F5744", fontWeight: 700, fontSize: 12.5 }}>
                    Voltar para o Dia {diaAtivo - 1}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {aba === "receitas" && (
          <div className="fade" style={{ padding: "24px 20px 0" }}>
            <Cabecalho titulo="Receitas" subtitulo="Combinam com cada fase do protocolo" />
            {[1, 2, 3].map((faseId) => (
              <div key={faseId} style={{ marginBottom: 20 }}>
                <span className="mono" style={{ fontSize: 11, color: PHASES[faseId].cor, fontWeight: 700 }}>FASE {faseId} · {PHASES[faseId].nome.toUpperCase()}</span>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                  {RECEITAS.filter((r) => r.fase === faseId).map((r) => {
                    const Icon = r.icon;
                    return (
                      <button key={r.id} onClick={() => setReceitaAberta(r)} style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", border: "1px solid #E3EEE6", borderRadius: 16, padding: 14, textAlign: "left" }}>
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: PHASES[faseId].corSuave, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <Icon size={20} color={PHASES[faseId].cor} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{r.nome}</div>
                          <div style={{ fontSize: 11.5, color: PHASES[faseId].cor, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>✦ {r.beneficio}</div>
                        </div>
                        <ChevronRight size={16} color="#9AA79E" style={{ flexShrink: 0 }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <span className="mono" style={{ fontSize: 11, color: "#6B7B70", fontWeight: 700 }}>REFERÊNCIA DE CHÁS</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8, marginBottom: 16 }}>
              {CHAS.map((c) => (
                <div key={c.nome} style={{ background: "#fff", border: "1px solid #E3EEE6", borderRadius: 14, padding: 14 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 2 }}>{c.nome}</div>
                  <div style={{ fontSize: 12.5, color: "#6B7B70", marginBottom: 4 }}>{c.efeito}</div>
                  <div className="mono" style={{ fontSize: 11.5, color: "#2F5744" }}>{c.dose}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "#FBE7EA", borderRadius: 14, padding: 14, display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 8 }}>
              <AlertTriangle size={16} color="#D98A93" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 12, lineHeight: 1.5 }}>{AVISOS[0]} {AVISOS[1]}</div>
            </div>
          </div>
        )}

        {aba === "progresso" && (
          <div className="fade" style={{ padding: "24px 20px 0" }}>
            <Cabecalho titulo="Seu progresso" subtitulo="Os 7 dias do protocolo, de relance" />
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              <Estatistica valor={diasCompletos} label="dias completos" />
              <Estatistica valor={`${(aguaTotal / 1000).toFixed(1)}L`} label="água no total" />
              <Estatistica valor={sequencia} label="sequência atual" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Array.from({ length: TOTAL_DIAS }, (_, i) => i + 1).map((d) => {
                const f = faseDoDia(d);
                const dd = estado.dias[d] || diaVazio();
                const tks = TAREFAS_POR_FASE[f.id];
                const done = tks.filter((t) => dd.tarefas[t.id]).length;
                const pct = Math.round((done / tks.length) * 100);
                const pctA = Math.min(100, Math.round((dd.aguaMl / metaAgua) * 100));
                return (
                  <button key={d} onClick={() => { irParaDia(d); setAba("hoje"); }} style={{ background: "#fff", border: "1px solid #E3EEE6", borderRadius: 16, padding: 14, display: "flex", alignItems: "center", gap: 14, textAlign: "left" }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: f.corSuave, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span className="fraunces" style={{ fontSize: 17, fontWeight: 700, color: f.cor }}>{d}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 3 }}>Fase {f.id} · {f.nome}</div>
                      <div style={{ fontSize: 12, color: "#6B7B70" }}>Tarefas {pct}% · Água {pctA}%</div>
                    </div>
                    {pct === 100 && <div style={{ width: 24, height: 24, borderRadius: 999, background: "#2F5744", display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={14} color="#fff" strokeWidth={3} /></div>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {aba === "perfil" && (
          <div className="fade" style={{ padding: "24px 20px 0" }}>
            <Cabecalho titulo="Perfil" subtitulo="Suas informações e evolução" />
            <div style={{ background: "#fff", border: "1px solid #E3EEE6", borderRadius: 20, padding: 18, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: 999, background: "#2F5744", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18 }} className="fraunces">
                  {perfil.nome.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{perfil.nome}</div>
                  <div style={{ fontSize: 12.5, color: "#6B7B70" }}>{OBJETIVOS.find((o) => o.id === perfil.objetivo)?.label}</div>
                </div>
                <button onClick={() => { setForm({ nome: perfil.nome, peso: perfil.peso || "", objetivo: perfil.objetivo }); setEditandoPerfil(true); }} style={{ width: 36, height: 36, borderRadius: 10, border: "1.5px solid #E3EEE6", background: "#F4F7F3", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Pencil size={14} color="#6B7B70" />
                </button>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1, background: "#F4F7F3", borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "#6B7B70", marginBottom: 2 }}>Peso</div>
                  <div className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{perfil.peso ? `${perfil.peso}kg` : "—"}</div>
                </div>
                <div style={{ flex: 1, background: "#F4F7F3", borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "#6B7B70", marginBottom: 2 }}>Meta de água</div>
                  <div className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{metaAgua}ml</div>
                </div>
              </div>
            </div>

            {/* Área de upsell */}
            <div style={{ background: "linear-gradient(135deg, #2F5744, #1F3A2D)", borderRadius: 20, padding: 20, marginBottom: 16, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: 999, background: "rgba(243,233,210,0.08)" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <Lock size={16} color="#F3E9D2" />
                <span style={{ fontSize: 11, fontWeight: 700, color: "#F3E9D2", letterSpacing: 0.5 }}>PRÓXIMO NÍVEL</span>
              </div>
              <div className="fraunces" style={{ color: "#fff", fontSize: 19, marginBottom: 6 }}>Continue sua evolução</div>
              <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, lineHeight: 1.5, marginBottom: 16 }}>
                Terminou os 7 dias? Existe um protocolo de manutenção para não voltar a inchar — com plano estendido e receitas exclusivas.
              </p>
              <button onClick={() => setUpsellClicado(true)} style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "none", background: "#F3E9D2", color: "#2F5744", fontWeight: 700, fontSize: 13.5 }}>
                {upsellClicado ? "Em breve por aqui ✓" : "Quero saber mais"}
              </button>
            </div>

            <button onClick={reiniciarProtocolo} style={{ width: "100%", padding: "12px 0", borderRadius: 12, border: "1.5px solid #E3EEE6", background: "#fff", color: "#6B7B70", fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <RotateCcw size={14} /> Reiniciar protocolo
            </button>
            {erroSalvar && <div style={{ fontSize: 11, color: "#D98A93", textAlign: "center", marginTop: 10 }}>Não foi possível salvar agora — tente novamente.</div>}
          </div>
        )}
      </main>

      <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff", borderTop: "1px solid #E3EEE6", display: "flex", padding: "10px 20px calc(10px + env(safe-area-inset-bottom))", maxWidth: 480, margin: "0 auto", width: "100%" }}>
        {[
          { id: "hoje", label: "Hoje", icon: Droplet },
          { id: "receitas", label: "Receitas", icon: ChefHat },
          { id: "progresso", label: "Progresso", icon: TrendingUp },
          { id: "perfil", label: "Perfil", icon: User },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setAba(id)} style={{ flex: 1, background: "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "6px 0", color: aba === id ? "#2F5744" : "#9AA79E" }}>
            <Icon size={20} strokeWidth={aba === id ? 2.5 : 2} />
            <span style={{ fontSize: 10.5, fontWeight: aba === id ? 700 : 500 }}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ============ Subcomponentes ============ */
function FontImports() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500&display=swap');
      * { box-sizing: border-box; }
      .fraunces { font-family: 'Fraunces', serif; }
      .mono { font-family: 'IBM Plex Mono', monospace; }
      button { font-family: inherit; cursor: pointer; }
      button:focus-visible, input:focus-visible { outline: 2px solid #2F5744; outline-offset: 2px; }
      input::placeholder { color: rgba(255,255,255,0.4); }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
      @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      .fade { animation: fadeIn 0.28s ease-out; }
    `}</style>
  );
}

function Cabecalho({ titulo, subtitulo }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <h1 className="fraunces" style={{ fontSize: 26, margin: "4px 0 4px" }}>{titulo}</h1>
      <p style={{ fontSize: 13.5, color: "#6B7B70", margin: 0 }}>{subtitulo}</p>
    </div>
  );
}

function Cartao({ titulo, icon, extra, children }) {
  return (
    <div style={{ background: "#fff", borderRadius: 20, padding: 18, marginBottom: 14, border: "1px solid #E3EEE6" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {icon}
          <span style={{ fontWeight: 700, fontSize: 14.5 }}>{titulo}</span>
        </div>
        {extra}
      </div>
      {children}
    </div>
  );
}

function LegendaAnel({ cor, label, valor }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, background: cor, flexShrink: 0 }} />
      <span style={{ fontSize: 12.5, color: "#6B7B70", flex: 1 }}>{label}</span>
      <span className="mono" style={{ fontSize: 12.5, fontWeight: 700 }}>{valor}</span>
    </div>
  );
}

function Estatistica({ valor, label }) {
  return (
    <div style={{ flex: 1, background: "#fff", border: "1px solid #E3EEE6", borderRadius: 16, padding: "14px 10px", textAlign: "center" }}>
      <div className="fraunces" style={{ fontSize: 20, fontWeight: 700, color: "#2F5744" }}>{valor}</div>
      <div style={{ fontSize: 10.5, color: "#6B7B70", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function ReceitaModal({ receita, onClose }) {
  const Icon = receita.icon;
  const fase = PHASES[receita.fase];
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(31,46,36,0.55)", display: "flex", alignItems: "flex-end", zIndex: 50 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#F4F7F3", width: "100%", maxWidth: 480, margin: "0 auto", borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: "20px 22px 32px", maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 999, background: "#fff", border: "1px solid #E3EEE6", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={16} /></button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: fase.corSuave, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon size={24} color={fase.cor} />
          </div>
          <div>
            <span className="mono" style={{ fontSize: 10.5, color: fase.cor, fontWeight: 700 }}>FASE {fase.id} · {receita.tempo.toUpperCase()}</span>
            <h2 className="fraunces" style={{ fontSize: 20, margin: "2px 0 0" }}>{receita.nome}</h2>
          </div>
        </div>
        <div style={{ background: fase.corSuave, borderRadius: 16, padding: 16, marginBottom: 18, display: "flex", gap: 12, alignItems: "flex-start" }}>
          <Sparkles size={18} color={fase.cor} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <div className="mono" style={{ fontSize: 10.5, color: fase.cor, fontWeight: 700, marginBottom: 4 }}>POR QUE AJUDA</div>
            <div style={{ fontSize: 13.5, color: "#1F2E24", lineHeight: 1.5 }}>{receita.beneficio}</div>
          </div>
        </div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Ingredientes</div>
          <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5 }}>
            {receita.ingredientes.map((ing, i) => <li key={i} style={{ fontSize: 13.5, color: "#3A4A40" }}>{ing}</li>)}
          </ul>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Modo de preparo</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {receita.modo.map((passo, i) => (
              <div key={i} style={{ display: "flex", gap: 10 }}>
                <span className="mono" style={{ width: 20, height: 20, borderRadius: 999, background: fase.corSuave, color: fase.cor, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                <span style={{ fontSize: 13.5, color: "#3A4A40" }}>{passo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
