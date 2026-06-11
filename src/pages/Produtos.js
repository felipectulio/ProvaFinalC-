import { useEffect, useState } from "react";
import api from "../services/api";
import "./Produtos.css";

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  
  // Estado para controlar se estamos editando um produto existente
  const [codigoEdicao, setCodigoEdicao] = useState(null);

  useEffect(() => {
    listarProdutos();
  }, []);

  // [GET] Listar Produtos
  async function listarProdutos() {
    const token = localStorage.getItem("token");
    const response = await api.get("/produto", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setProdutos(response.data);
  }

  // [POST] Criar ou [PUT] Editar Produto
  async function salvarProduto() {
    const token = localStorage.getItem("token");
    
    // Objeto com os dados do formulário
    const dadosProduto = { nome, descricao, preco: parseFloat(preco) };
    const configuracaoHeader = { headers: { Authorization: `Bearer ${token}` } };

    if (codigoEdicao) {
      // Se tem código em edição, faz o PUT
      await api.put(`/produto/${codigoEdicao}`, dadosProduto, configuracaoHeader);
    } else {
      // Se não tem, faz o POST (Novo produto)
      await api.post("/produto", dadosProduto, configuracaoHeader);
    }

    // Limpa o formulário e reseta o estado de edição
    limparFormulario();
    listarProdutos();
  }

  // [DELETE] Excluir Produto
  async function excluirProduto(codigo) {
    const token = localStorage.getItem("token");
    
    if (window.confirm("Deseja realmente excluir este produto?")) {
      await api.delete(`/produto/${codigo}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      listarProdutos();
    }
  }

  // Função auxiliar para preparar o formulário para edição
  function prepararEdicao(produto) {
    setCodigoEdicao(produto.codigo);
    setNome(produto.nome);
    setDescricao(produto.descricao);
    setPreco(produto.preco);
  }

  function limparFormulario() {
    setCodigoEdicao(null);
    setNome("");
    setDescricao("");
    setPreco("");
  }

  return (
    <div className="container">
      <h1>Manutenção de Produtos</h1>
      
      <div className="formulario">
        <input
          placeholder="Nome do Produto"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <input
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
        <input
          placeholder="Preço"
          type="number"
          step="0.01"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
        />
        
        <button onClick={salvarProduto} className="btn-salvar">
          {codigoEdicao ? "Atualizar" : "Salvar"}
        </button>
        
        {codigoEdicao && (
          <button onClick={limparFormulario} className="btn-cancelar">
            Cancelar
          </button>
        )}
      </div>

      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Descrição</th>
            <th>Preço</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {produtos.map((produto) => (
            <tr key={produto.codigo}>
              <td>{produto.nome}</td>
              <td>{produto.descricao}</td>
              <td>R$ {parseFloat(produto.preco).toFixed(2)}</td>
              <td>
                <button 
                  className="btn-editar" 
                  onClick={() => prepararEdicao(produto)}
                >
                  Editar
                </button>
                <button 
                  className="btn-excluir" 
                  onClick={() => excluirProduto(produto.codigo)}
                >
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Produtos;