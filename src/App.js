import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Clientes from "./pages/Clientes";
import Produtos from "./pages/Produtos"; // Importação da nova página de Produtos

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota da tela de Login (Página inicial) */}
        <Route path="/" element={<Login />} />

        {/* Rota da tela de Gerenciamento de Clientes */}
        <Route path="/clientes" element={<Clientes />} />

        {/* Rota adicionada para a Atividade 21: Manutenção de Produtos */}
        <Route path="/produtos" element={<Produtos />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;