import api from "../api/api";

export interface Usuario {
  id: number | string;
  cpf?: string;
  nomeCompleto: string;
  role: "admin" | "motorista";
}

export interface LoginResponse {
  accessToken: string;
  usuario: Usuario;
}

export const authService = {
  async login(cpf: string, senha: string): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/auth/login", { cpf, senha });
    const { accessToken, usuario } = response.data;

    localStorage.setItem("@onebus:token", accessToken);
    localStorage.setItem("@onebus:usuario", JSON.stringify(usuario));

    return response.data;
  },

  logout() {
    localStorage.removeItem("@onebus:token");
    localStorage.removeItem("@onebus:usuario");
  },

  getUsuarioLogado(): Usuario | null {
    const data = localStorage.getItem("@onebus:usuario");
    return data ? JSON.parse(data) : null;
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("@onebus:token");
  },
};
