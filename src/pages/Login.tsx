
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const COR_DESTAQUE = '#ffb900';
const AZUL_MARINHO = '#263449';

export default function Login() {
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      await authService.login(cpf, senha);
      navigate('/dashboard');
    } catch (err: any) {
      setErro(
        err.response?.data?.erro ||
        'Erro ao realizar login. Verifique suas credenciais.'
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div
      className="position-relative vh-100 overflow-hidden bg-white d-flex align-items-center"
      style={{ fontFamily: 'inherit' }}
    >
      {/* Card de Login */}
      <div className="container position-relative" style={{ zIndex: 2 }}>
        <div className="row">
          <div className="col-12 col-sm-9 col-md-6 col-lg-4 offset-md-1">
            <div className="card shadow-sm border-0 p-4 rounded-4">
              <div className="text-center mb-4">
                <i
                  className="fas fa-bus fa-2x mb-2"
                  style={{ color: COR_DESTAQUE }}
                ></i>

                <h4 className="fw-bold mb-0">OneBus</h4>
                <small className="text-muted">Acesso administrativo</small>
              </div>

              {erro && (
                <div className="alert alert-danger py-2">{erro}</div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">CPF</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    maxLength={11}                    
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Senha</label>
                  <div className="input-group">
                      <input
                        type={mostrarSenha ? 'text' : 'password'}
                        className="form-control border-end-0"
                        placeholder="Digite sua senha"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn border border-start-0 text-secondary bg-white"
                        style={{ borderColor: 'var(--bs-border-color)' }}
                        onClick={() => setMostrarSenha((prev) => !prev)}
                        title={mostrarSenha ? 'Esconder senha' : 'Mostrar senha'}
                      >
                        <i className={`fas ${mostrarSenha ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                </div>

                <button
                  type="submit"
                  className="btn w-100 text-white fw-semibold"
                  style={{ backgroundColor: COR_DESTAQUE }}
                  disabled={carregando}
                >
                  {carregando ? 'Entrando...' : 'Entrar'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Background SVG */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
        className="position-absolute bottom-0 start-0 w-100 h-100"
        style={{ zIndex: 1, pointerEvents: 'none' }}
      >
        <defs>
          {/* Degradê principal */}
          <linearGradient id="ondaAmarela" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffcc00" />
            <stop offset="55%" stopColor="#ffb900" />
            <stop offset="100%" stopColor="#ff9800" />
          </linearGradient>

          {/* Camada secundária */}
          <linearGradient id="ondaSecundaria" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffda45" />
            <stop offset="100%" stopColor="#ffae00" />
          </linearGradient>

          {/* Carroceria do ônibus */}
          <linearGradient id="corpoOnibus" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffdc35" />
            <stop offset="100%" stopColor="#ffb900" />
          </linearGradient>

          {/* Janelas */}
          <linearGradient id="janelaOnibus" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34465e" />
            <stop offset="100%" stopColor="#1d293b" />
          </linearGradient>

          {/* Sombra */}
          <filter id="sombraOnibus" x="-20%" y="-30%" width="140%" height="170%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
            <feOffset dy="5" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.18" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <style>{`
          .sinal-onda {
            animation: pulsarSinal 2.4s ease-in-out infinite;
          }

          .sinal-onda-2 {
            animation-delay: 0.4s;
          }

          .sinal-onda-3 {
            animation-delay: 0.8s;
          }

          @keyframes pulsarSinal {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 1; }
          }
        `}</style>

        {/* Onda principal */}
        <path
          d="
            M 180 800
            C 300 710, 410 660, 560 670
            C 690 678, 760 580, 880 540
            C 1000 500, 1080 410, 1170 430
            C 1260 450, 1340 340, 1440 330
            L 1440 800 Z
          "
          fill="url(#ondaAmarela)"
        />

        {/* Segunda camada da onda */}
        <path
          d="
            M 420 800
            C 550 720, 660 700, 790 650
            C 920 600, 1010 550, 1130 555
            C 1250 560, 1350 475, 1440 445
            L 1440 800 Z
          "
          fill="url(#ondaSecundaria)"
          opacity="0.65"
        />

        {/* Sinal de conectividade */}
        <g
          fill="none"
          strokeLinecap="round"
        >
          <circle
            cx="1150"
            cy="365"
            r="8"
            fill="#ffb900"
          />

          <path
            className="sinal-onda"
            d="M 1110 345 A 55 55 0 0 1 1165 300"
            stroke="#ffca28"
            strokeWidth="12"
          />

          <path
            className="sinal-onda sinal-onda-2"
            d="M 1075 325 A 100 100 0 0 1 1175 245"
            stroke="#ffbd16"
            strokeWidth="12"
          />

          <path
            className="sinal-onda sinal-onda-3"
            d="M 1040 305 A 145 145 0 0 1 1185 190"
            stroke="#ffad00"
            strokeWidth="12"
          />
        </g>

        {/* Ônibus escolar */}
        <g
          transform="translate(880, 565)"
          filter="url(#sombraOnibus)"
        >
          {/* Sombra no chão */}
          <ellipse
            cx="215"
            cy="210"
            rx="220"
            ry="12"
            fill="#9c6500"
            opacity="0.3"
          />

          {/* Para-choque traseiro */}
          <rect
            x="-5"
            y="170"
            width="22"
            height="15"
            rx="7"
            fill={AZUL_MARINHO}
          />

          {/* Para-choque dianteiro */}
          <rect
            x="402"
            y="170"
            width="25"
            height="15"
            rx="7"
            fill={AZUL_MARINHO}
          />

          {/* Corpo principal */}
          <rect
            x="0"
            y="0"
            width="420"
            height="180"
            rx="22"
            fill="url(#corpoOnibus)"
          />

          {/* Faixa superior da carroceria */}
          <rect
            x="12"
            y="8"
            width="396"
            height="7"
            rx="4"
            fill="#fff0a3"
            opacity="0.8"
          />

          {/* Janelas */}
          <g fill="url(#janelaOnibus)">
            <rect x="25" y="25" width="90" height="53" rx="9" />
            <rect x="128" y="25" width="90" height="53" rx="9" />
            <rect x="231" y="25" width="90" height="53" rx="9" />
            <rect x="334" y="25" width="70" height="53" rx="9" />
          </g>

          {/* Reflexo nas janelas */}
          <g
            fill="white"
            opacity="0.09"
          >
            <path d="M 35 32 L 65 32 L 42 70 L 25 70 Z" />
            <path d="M 138 32 L 168 32 L 145 70 L 128 70 Z" />
            <path d="M 241 32 L 271 32 L 248 70 L 231 70 Z" />
            <path d="M 344 32 L 374 32 L 351 70 L 334 70 Z" />
          </g>

          {/* Faixa lateral azul-marinho */}
          <rect
            x="0"
            y="86"
            width="420"
            height="7"
            fill={AZUL_MARINHO}
          />

          {/* Rodas */}
          <g>
            {/* Pneu traseiro */}
            <circle cx="85" cy="180" r="45" fill="#202a3a" />
            <circle cx="85" cy="180" r="25" fill="#e7eaf0" />
            <circle cx="85" cy="180" r="13" fill="#aeb8c6" />

            {/* Pneu dianteiro */}
            <circle cx="335" cy="180" r="45" fill="#202a3a" />
            <circle cx="335" cy="180" r="25" fill="#e7eaf0" />
            <circle cx="335" cy="180" r="13" fill="#aeb8c6" />
          </g>
        </g>
      </svg>
    </div>
  );
}

