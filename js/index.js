import { supabase } from './supabase.js'

// Verificar login e ajustar página
async function verificarLogin() {
  const { data: { user } } = await supabase.auth.getUser()
  const navLogin = document.getElementById('nav-login')

  if (user) {
    // Buscar nome do perfil
    const { data: perfil } = await supabase.from('perfis').select('nome').eq('id', user.id).single()
    const nome = perfil?.nome.split(' ')[0] || 'Missionário'

    // Atualizar nav
    navLogin.textContent = `Olá, ${nome}`
    navLogin.href = 'painel.html'

    // Esconder seção cadastro e mostrar mensagem
    const participe = document.getElementById('participe')
    participe.innerHTML = `
      <div class="container" style="text-align:center;padding:3rem 2rem;">
        <p class="section-label">Você está conectado</p>
        <h2 class="section-title">Bem-vindo de volta, ${nome}!</h2>
        <div class="divider" style="margin:1rem auto;"></div>
        <p style="color:var(--texto-suave);margin-bottom:1.5rem;">Acesse seu painel para se inscrever no próximo evento e acompanhar sua jornada missionária.</p>
        <a href="painel.html" class="btn-primary">Acessar meu painel</a>
      </div>`
  }
}

// Carregar próximo evento
async function carregarProximoEvento() {
  const { data, error } = await supabase
    .from('eventos')
    .select('*')
    .eq('ativo', true)
    .order('data_inicio', { ascending: true })
    .limit(1)
    .single()

  if (error || !data) {
    mostrarSemEvento()
    return
  }

  const dataInicio = new Date(data.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
  const dataFim = new Date(data.data_fim + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

  document.getElementById('evento-nome').textContent = data.nome
  document.getElementById('evento-data').textContent = `${dataInicio} a ${dataFim}`
  document.getElementById('evento-local').textContent = data.local
  document.getElementById('evento-descricao').textContent = data.descricao
}

// Visual da seção quando não existe evento ativo
function mostrarSemEvento() {
  const secao = document.getElementById('proximo-evento')
  secao.classList.add('sem-evento')
  document.getElementById('ultimo-impacto')?.removeAttribute('hidden') // NOVO: mostra o bloco "Último impacto"
  secao.querySelector('.section-label').textContent = 'Fique atento'
  secao.querySelector('.section-title').textContent = 'O próximo impacto já está no coração de Deus'

  const mensagemZap = encodeURIComponent('Olá! Quero ser avisado(a) do próximo impacto evangelístico da Missão Ide ao Sertão.')

  const iconeInstagram = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5"></rect>
      <circle cx="12" cy="12" r="4"></circle>
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle>
    </svg>`

  const info = secao.querySelector('.evento-destaque-info')
  info.innerHTML = `
    <h3 style="text-align:left;">Em breve novo evento!</h3>
    <blockquote class="evento-versiculo" style="border-left:3px solid var(--amarelo);padding:0.2rem 0 0.2rem 1rem;">
      <p style="font-family:'EB Garamond',serif;font-size:1.15rem;font-style:italic;color:var(--texto);line-height:1.5;margin:0 0 0.3rem;">"Intão disse Jesus: na verdade a roça é grande, mas os cabra macho são bem pouquim."</p>
      <cite style="font-style:normal;font-size:0.8rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:var(--terracota);">Mateus 9:37</cite>
    </blockquote>
    <div class="evento-acoes" style="display:flex;flex-wrap:wrap;gap:0.8rem;">
      <a href="https://wa.me/5574998109982?text=${mensagemZap}" target="_blank" rel="noopener" class="btn-primary" style="margin:0;">Quero ser avisado do próximo impacto</a>
      <a href="https://www.instagram.com/missaoideaosertao" target="_blank" rel="noopener"
         style="display:inline-flex;align-items:center;gap:0.5rem;background:var(--marrom);color:var(--amarelo);border:2px solid var(--marrom);padding:0.8rem 1.6rem;border-radius:4px;font-weight:600;font-size:0.95rem;text-decoration:none;margin:0;transition:transform 0.15s, background 0.2s;"
         onmouseover="this.style.background='#2a1d14';this.style.transform='translateY(-1px)'"
         onmouseout="this.style.background='var(--marrom)';this.style.transform='none'">
        ${iconeInstagram}
        Siga @missaoideaosertao
      </a>
    </div>
  `

  const img = secao.querySelector('.evento-destaque-img img')
  img.src = 'grupopiaui.jpeg'
  img.alt = 'Equipe da Missão Ide ao Sertão'
  img.style.objectFit = 'cover'
}

// Botão inscrever no evento — verifica se está logado
async function configurarBtnEvento() {
  const { data: { user } } = await supabase.auth.getUser()
  const btn = document.getElementById('btn-inscrever-evento')
  if (!btn) return
  if (user) {
    btn.href = 'painel.html'
  } else {
    btn.href = 'login.html'
  }
}

// Formulário de cadastro
document.getElementById('inscricaoForm').addEventListener('submit', async (e) => {
  e.preventDefault()

  const nome = document.getElementById('nome').value
  const email = document.getElementById('email').value
  const senha = document.getElementById('senha').value
  const telefone = document.getElementById('telefone').value
  const cidade = document.getElementById('cidade').value
  const estado_civil = document.getElementById('estado_civil').value
  const cidade_igreja = document.getElementById('cidade_igreja').value
  const nome_pastor = document.getElementById('nome_pastor').value
  const telefone_pastor = document.getElementById('telefone_pastor').value
  const batizado = document.getElementById('batizado').value === 'true'
  const experiencia_missionaria = document.getElementById('experiencia_missionaria').value === 'true'
  const habilidade = document.getElementById('habilidade').value
  const visao_missoes = document.getElementById('visao_missoes').value

  const botao = document.querySelector('.form-submit')
  botao.textContent = 'Cadastrando...'
  botao.disabled = true

  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password: senha })

  if (authError) {
    alert('Erro ao criar conta: ' + authError.message)
    botao.textContent = 'Criar minha conta'
    botao.disabled = false
    return
  }

  const genero = document.getElementById('genero').value
  const idade = parseInt(document.getElementById('idade').value) || null

  const { error: perfilError } = await supabase.from('perfis').insert({
    id: authData.user.id,
    nome,
    email,
    telefone,
    cidade,
    genero,
    idade,
    estado_civil,
    cidade_igreja,
    nome_pastor,
    telefone_pastor,
    batizado,
    experiencia_missionaria,
    habilidade,
    visao_missoes
  })

  if (perfilError) {
    console.error('Erro ao salvar perfil:', perfilError)
  }

  document.getElementById('formCard').style.display = 'none'
  document.getElementById('formSucesso').style.display = 'block'
})

// Menu mobile
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('navLinks').classList.toggle('open')
})

document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open')
  })
})

// Inicializar
carregarProximoEvento()
configurarBtnEvento()
verificarLogin()