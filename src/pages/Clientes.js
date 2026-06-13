import { useState, useEffect } from "react";
import api from "../services/api";
import "./Clientes.css"; // Use o seu CSS existente

function GerenciamentoSalas() {
  const [salas, setSalas] = useState([]);
  const [nome, setNome] = useState("");
  const [capacidade, setCapacidade] = useState("");
  const [possuiProjetor, setPossuiProjetor] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [mensagem, setMensagem] = useState("");

  // Recupera o token que você salvou no Login.js
  const token = localStorage.getItem("token");

  // Configuração do cabeçalho com o Token Bearer exigido pelo .NET
  const configAutorizacao = {
    headers: { Authorization: `Bearer ${token}` }
  };

  // Carrega as salas assim que a tela abre
  useEffect(() => {
    carregarSalas();
  }, []);

  // 1. BUSCAR (GET)
  async function carregarSalas() {
    try {
      const response = await api.get("/salas", configAutorizacao);
      setSalas(response.data);
    } catch (err) {
      setMensagem("Erro ao carregar as salas. Verifique se está autenticado.");
    }
  }

  // 2. CADASTRAR (POST) ou ATUALIZAR (PUT)
  async function salvarSala(e) {
    e.preventDefault();
    const dadosSala = { 
      nome, 
      capacidade: parseInt(capacidade), 
      possuiProjetor 
    };

    try {
      if (editandoId === null) {
        // Criar nova sala
        await api.post("/salas", dadosSala, configAutorizacao);
      } else {
        // Atualizar sala existente
        await api.put(`/salas/${editandoId}`, dadosSala, configAutorizacao);
      }
      
      setMensagem("Operação realizada com sucesso!");
      limparFormulario();
      carregarSalas();
    } catch (err) {
      setMensagem("Erro ao salvar os dados da sala.");
    }
  }

  // 3. EXCLUIR (DELETE)
  async function excluirSala(id) {
    if (!window.confirm("Tem certeza que deseja excluir esta sala?")) return;

    try {
      await api.delete(`/salas/${id}`, configAutorizacao);
      setMensagem("Sala excluída com sucesso!");
      carregarSalas();
    } catch (err) {
      setMensagem("Erro ao excluir a sala.");
    }
  }

  function prepararEdicao(sala) {
    setEditandoId(sala.id);
    setNome(sala.nome);
    setCapacidade(sala.capacidade);
    setPossuiProjetor(sala.possuiProjetor);
  }

  function limparFormulario() {
    setEditandoId(null);
    setNome("");
    setCapacidade("");
    setPossuiProjetor(false);
  }

  return (
    <div className="container">
      <h2>Gerenciar Salas de Reunião</h2>
      {mensagem && <p className="mensagem-alerta">{mensagem}</p>}

      <form onSubmit={salvarSala}>
        <input 
          type="text" 
          placeholder="Nome da Sala" 
          value={nome} 
          onChange={e => setNome(e.target.value)} 
          required 
        />
        <input 
          type="number" 
          placeholder="Capacidade" 
          value={capacidade} 
          onChange={e => setCapacidade(e.target.value)} 
          required 
        />
        <label>
          <input 
            type="checkbox" 
            checked={possuiProjetor} 
            onChange={e => setPossuiProjetor(e.target.checked)} 
          />
          Possui Projetor?
        </label>
        
        <button type="submit">{editandoId ? "Atualizar" : "Adicionar"}</button>
        {editandoId && <button type="button" onClick={limparFormulario}>Cancelar</button>}
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Capacidade</th>
            <th>Projetor</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {salas.map(sala => (
            <tr key={sala.id}>
              <td>{sala.id}</td>
              <td>{sala.nome}</td>
              <td>{sala.capacidade}</td>
              <td>{sala.possuiProjetor ? "Sim" : "Não"}</td>
              <td>
                <button onClick={() => prepararEdicao(sala)}>Editar</button>
                <button onClick={() => excluirSala(sala.id)}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default GerenciamentoSalas;