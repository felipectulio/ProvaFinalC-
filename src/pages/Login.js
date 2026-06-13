import { useState } from "react";
import api from "../services/api";
import "./Login.css";

function Login() {
  // A avaliação pede especificamente 'email' e 'senha'
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  async function fazerLogin(e) {
  e.preventDefault();
  try {
    // Note as iniciais MAIÚSCULAS dentro do objeto enviado
    const response = await api.post("/login", {
      Email: email, // Envia o estado 'email' para a propriedade 'Email'
      Senha: senha  // Envia o estado 'senha' para a propriedade 'Senha'
    });

    localStorage.setItem("token", response.data.token);
    window.location.href = "/clientes";
  } catch (err) {
    alert("E-mail ou senha inválidos.");
  }
}

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={fazerLogin}>
        <h1>Login</h1>
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
}

export default Login;