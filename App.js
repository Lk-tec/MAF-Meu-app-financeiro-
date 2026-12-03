import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';

const API_URL = 'http://10.67.61.40/api_financeiro';

const USUARIO_PADRAO = {
  cd_usuario: 1,
  nm_usuario: 'Aluno Teste',
  email_usuario: 'aluno@etec.sp.gov.br',
  senha_usuario: '123456',
  cd_conta: 1,
  saldo_inicial: 1250.0,
};

const CATEGORIAS_INICIAIS = [
  { cd_categoria: 1, nm_categoria: 'Salário / Mesada', tipo_categoria: 'ENTRADA' },
  { cd_categoria: 2, nm_categoria: 'Freelance', tipo_categoria: 'ENTRADA' },
  { cd_categoria: 3, nm_categoria: 'Alimentação', tipo_categoria: 'SAIDA' },
  { cd_categoria: 4, nm_categoria: 'Transporte', tipo_categoria: 'SAIDA' },
  { cd_categoria: 5, nm_categoria: 'Lazer', tipo_categoria: 'SAIDA' },
];

const RECEBIDAS_INICIAIS = [
  {
    cd_transferencia_recibo: 1,
    id_conta_destino: 1,
    id_conta: 2,
    id_categoria: 1,
    nm_categoria: 'Salário / Mesada',
    vl_transferencia_recibo: 1500.0,
    descricao_transferencia_recibo: 'Pagamento inicial / ajuda de custo',
    data_hora_recibo: '2026-11-20 09:00',
  },
];

const ENVIADAS_INICIAIS = [
  {
    cd_transferencia_envio: 1,
    id_conta: 1,
    id_conta_destino: 2,
    id_categoria: 3,
    nm_categoria: 'Alimentação',
    vl_transferencia_envio: 250.0,
    descricao_transferencia_envio: 'Lanche e mercado da semana',
    data_hora_envio: '2026-11-22 18:30',
  },
];

function formatarMoeda(valor) {
  const numero = Number(valor) || 0;
  return `R$ ${numero.toFixed(2).replace('.', ',')}`;
}

export default function App() {
  const [logado, setLogado] = useState(false);
  const [emailLogin, setEmailLogin] = useState('aluno@etec.sp.gov.br');
  const [senhaLogin, setSenhaLogin] = useState('123456');

  const [abaAtiva, setAbaAtiva] = useState('movimentacoes');

  const [usuario, setUsuario] = useState(USUARIO_PADRAO);
  const [categorias, setCategorias] = useState(CATEGORIAS_INICIAIS);
  const [recebidas, setRecebidas] = useState(RECEBIDAS_INICIAIS);
  const [enviadas, setEnviadas] = useState(ENVIADAS_INICIAIS);

  const [tipoMov, setTipoMov] = useState('SAIDA');
  const [valorMov, setValorMov] = useState('');
  const [descricaoMov, setDescricaoMov] = useState('');
  const [contaDestinoMov, setContaDestinoMov] = useState('2');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(3);

  const [nomeCategoria, setNomeCategoria] = useState('');
  const [tipoCategoria, setTipoCategoria] = useState('SAIDA');

  const [filtroRelatorio, setFiltroRelatorio] = useState('TODAS');

  const totalEntradas = useMemo(() => {
    return recebidas.reduce(
      (acc, item) => acc + Number(item.vl_transferencia_recibo || 0),
      0
    );
  }, [recebidas]);

  const totalSaidas = useMemo(() => {
    return enviadas.reduce(
      (acc, item) => acc + Number(item.vl_transferencia_envio || 0),
      0
    );
  }, [enviadas]);

  const categoriasFiltradas = useMemo(() => {
    return categorias.filter((c) => c.tipo_categoria === tipoMov);
  }, [categorias, tipoMov]);

  async function handleLogin() {
    if (!emailLogin.trim() || !senhaLogin.trim()) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }

    if (API_URL) {
      try {
        const res = await fetch(`${API_URL}/login.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email_usuario: emailLogin.trim(),
            senha_usuario: senhaLogin,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.sucesso) {
          Alert.alert('Erro no login', data.mensagem || 'Credenciais inválidas.');
          return;
        }
setUsuario((prev) => ({
  ...prev,
  cd_usuario: data.usuario.cd_usuario,
  nm_usuario: data.usuario.nm_usuario,
  email_usuario: data.usuario.email_usuario,
  cd_conta: data.conta.cd_conta,
  saldo_inicial: Number(data.conta.saldo_conta),
}));

// Buscar movimentações e categorias do banco
const resposta = await fetch(
  `${API_URL}/dados.php?id_usuario=${data.usuario.cd_usuario}`
);

const dados = await resposta.json();

if (!resposta.ok || !dados.sucesso) {
  Alert.alert('Erro', 'Não foi possível carregar os dados.');
  return;
}

setCategorias(dados.categorias);
setRecebidas(dados.recebidas);
setEnviadas(dados.enviadas);

setUsuario((prev) => ({
  ...prev,
  saldo_inicial: Number(dados.conta.saldo_conta),
}));

setLogado(true);
return;
      } catch (err) {
        Alert.alert('Erro de conexão', 'Não foi possível conectar à API.');
        return;
      }
    }

    if (
      emailLogin.trim().toLowerCase() === usuario.email_usuario.toLowerCase() &&
      senhaLogin === usuario.senha_usuario
    ) {
      setLogado(true);
    } else {
      Alert.alert(
        'Login inválido',
        'Use aluno@etec.sp.gov.br e senha 123456 para testar.'
      );
    }
  }

  function alternarTipoMovimentacao(novoTipo) {
    setTipoMov(novoTipo);
    const primeiraCat = categorias.find((c) => c.tipo_categoria === novoTipo);
    if (primeiraCat) {
      setCategoriaSelecionada(primeiraCat.cd_categoria);
    }
  }

  async function handleAdicionarMovimentacao() {
    const valorLimpo = Number(valorMov.replace(',', '.'));
    if (!valorLimpo || valorLimpo <= 0) {
      Alert.alert('Valor inválido', 'Informe um valor maior que zero.');
      return;
    }
    if (!descricaoMov.trim()) {
      Alert.alert('Descrição obrigatória', 'Informe a descrição da movimentação.');
      return;
    }

    const catObj =
      categorias.find((c) => c.cd_categoria === categoriaSelecionada) ||
      categorias.find((c) => c.tipo_categoria === tipoMov);

    const agora = new Date().toISOString().slice(0, 16).replace('T', ' ');

try {
  const resposta = await fetch(`${API_URL}/movimentacao.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tipo: tipoMov,
      id_conta: usuario.cd_conta,
      id_categoria: catObj ? catObj.cd_categoria : null,
      valor: valorLimpo,
      descricao: descricaoMov.trim(),
    }),
  });

  const dados = await resposta.json();

  if (!resposta.ok || !dados.sucesso) {
    Alert.alert('Erro', dados.mensagem || 'Não foi possível salvar.');
    return;
  }

  // Atualizar os dados com o que está no banco
  const respostaDados = await fetch(
    `${API_URL}/dados.php?id_usuario=${usuario.cd_usuario}`
  );

  const dadosAtualizados = await respostaDados.json();

  setCategorias(dadosAtualizados.categorias);
  setRecebidas(dadosAtualizados.recebidas);
  setEnviadas(dadosAtualizados.enviadas);

  setUsuario((prev) => ({
    ...prev,
    saldo_inicial: Number(dadosAtualizados.conta.saldo_conta),
  }));

  setValorMov('');
  setDescricaoMov('');

  Alert.alert('Sucesso', 'Movimentação registrada!');
  return;

} catch (erro) {
  Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
  return;
}
    if (tipoMov === 'ENTRADA') {
      const novaRecebida = {
        cd_transferencia_recibo: Date.now(),
        id_conta_destino: usuario.cd_conta,
        id_conta: Number(contaDestinoMov) || null,
        id_categoria: catObj ? catObj.cd_categoria : null,
        nm_categoria: catObj ? catObj.nm_categoria : 'Sem categoria',
        vl_transferencia_recibo: valorLimpo,
        descricao_transferencia_recibo: descricaoMov.trim(),
        data_hora_recibo: agora,
      };
      setRecebidas((prev) => [novaRecebida, ...prev]);
    } else {
      const novaEnviada = {
        cd_transferencia_envio: Date.now(),
        id_conta: usuario.cd_conta,
        id_conta_destino: Number(contaDestinoMov) || null,
        id_categoria: catObj ? catObj.cd_categoria : null,
        nm_categoria: catObj ? catObj.nm_categoria : 'Sem categoria',
        vl_transferencia_envio: valorLimpo,
        descricao_transferencia_envio: descricaoMov.trim(),
        data_hora_envio: agora,
      };
      setEnviadas((prev) => [novaEnviada, ...prev]);
    }

    setValorMov('');
    setDescricaoMov('');
    Alert.alert('Sucesso', 'Movimentação registrada!');
  }

async function handleCriarCategoria() {
  if (!nomeCategoria.trim()) {
    Alert.alert('Atenção', 'Digite o nome da categoria.');
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/categoria.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id_usuario: usuario.cd_usuario,
        nm_categoria: nomeCategoria.trim(),
        tipo_categoria: tipoCategoria,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok || !dados.sucesso) {
      Alert.alert('Erro', dados.mensagem || 'Não foi possível criar a categoria.');
      return;
    }

    const respostaDados = await fetch(
      `${API_URL}/dados.php?id_usuario=${usuario.cd_usuario}`
    );

    const dadosAtualizados = await respostaDados.json();

    setCategorias(dadosAtualizados.categorias);
    setNomeCategoria('');

    Alert.alert('Sucesso', 'Categoria criada!');

  } catch (erro) {
    Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
  }
}

  const resumoPorCategoria = useMemo(() => {
    const mapa = {};

    recebidas.forEach((item) => {
      const nome = item.nm_categoria || 'Sem categoria';
      if (!mapa[nome]) {
        mapa[nome] = { nome, tipo: 'ENTRADA', total: 0, quantidade: 0 };
      }
      mapa[nome].total += Number(item.vl_transferencia_recibo || 0);
      mapa[nome].quantidade += 1;
    });

    enviadas.forEach((item) => {
      const nome = item.nm_categoria || 'Sem categoria';
      if (!mapa[nome]) {
        mapa[nome] = { nome, tipo: 'SAIDA', total: 0, quantidade: 0 };
      }
      mapa[nome].total += Number(item.vl_transferencia_envio || 0);
      mapa[nome].quantidade += 1;
    });

    return Object.values(mapa);
  }, [recebidas, enviadas]);

  const extratoUnificado = useMemo(() => {
    const listaEntradas = recebidas.map((r) => ({
      id: `rec-${r.cd_transferencia_recibo}`,
      tipo: 'ENTRADA',
      valor: Number(r.vl_transferencia_recibo),
      descricao: r.descricao_transferencia_recibo,
      categoria: r.nm_categoria || 'Sem categoria',
      data: r.data_hora_recibo,
    }));

    const listaSaidas = enviadas.map((e) => ({
      id: `env-${e.cd_transferencia_envio}`,
      tipo: 'SAIDA',
      valor: Number(e.vl_transferencia_envio),
      descricao: e.descricao_transferencia_envio,
      categoria: e.nm_categoria || 'Sem categoria',
      data: e.data_hora_envio,
    }));

    const combinada = [...listaEntradas, ...listaSaidas].sort((a, b) =>
      b.data.localeCompare(a.data)
    );

    if (filtroRelatorio === 'TODAS') return combinada;
    return combinada.filter((item) => item.tipo === filtroRelatorio);
  }, [recebidas, enviadas, filtroRelatorio]);

  if (!logado) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
        <ScrollView contentContainerStyle={styles.loginContainer}>
          <View style={styles.loginCard}>
            <Text style={styles.badge}>EXPO SNACK • MYSQL</Text>
            <Text style={styles.loginTitulo}>Gestão Financeira</Text>
            <Text style={styles.loginSubtitulo}>
              Acesse sua conta para controlar entradas, saídas, categorias e relatórios.
            </Text>

            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              value={emailLogin}
              onChangeText={setEmailLogin}
              placeholder="seuemail@exemplo.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              value={senhaLogin}
              onChangeText={setSenhaLogin}
              placeholder="Digite sua senha"
              placeholderTextColor="#94A3B8"
              secureTextEntry
            />

            <TouchableOpacity style={styles.botaoPrimario} onPress={handleLogin}>
              <Text style={styles.botaoPrimarioTexto}>Entrar</Text>
            </TouchableOpacity>

            <Text style={styles.dicaLogin}>
              Teste: aluno@etec.sp.gov.br / 123456
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerOla}>Olá, {usuario.nm_usuario}</Text>
          <Text style={styles.headerConta}>Conta #{usuario.cd_conta}</Text>
        </View>
        <TouchableOpacity style={styles.botaoSair} onPress={() => setLogado(false)}>
          <Text style={styles.botaoSairTexto}>Sair</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resumoRow}>
        <View style={[styles.resumoCard, styles.cardSaldo]}>
          <Text style={styles.resumoLabel}>Saldo Atual</Text>
          <Text style={styles.resumoValor}>{formatarMoeda(usuario.saldo_inicial)}</Text>
        </View>
        <View style={[styles.resumoCard, styles.cardEntrada]}>
          <Text style={styles.resumoLabel}>Entradas</Text>
          <Text style={styles.resumoValor}>{formatarMoeda(totalEntradas)}</Text>
        </View>
        <View style={[styles.resumoCard, styles.cardSaida]}>
          <Text style={styles.resumoLabel}>Saídas</Text>
          <Text style={styles.resumoValor}>{formatarMoeda(totalSaidas)}</Text>
        </View>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, abaAtiva === 'movimentacoes' && styles.tabAtiva]}
          onPress={() => setAbaAtiva('movimentacoes')}
        >
          <Text
            style={[
              styles.tabTexto,
              abaAtiva === 'movimentacoes' && styles.tabTextoAtivo,
            ]}
          >
            Movimentações
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, abaAtiva === 'categorias' && styles.tabAtiva]}
          onPress={() => setAbaAtiva('categorias')}
        >
          <Text
            style={[
              styles.tabTexto,
              abaAtiva === 'categorias' && styles.tabTextoAtivo,
            ]}
          >
            Categorias
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, abaAtiva === 'relatorios' && styles.tabAtiva]}
          onPress={() => setAbaAtiva('relatorios')}
        >
          <Text
            style={[
              styles.tabTexto,
              abaAtiva === 'relatorios' && styles.tabTextoAtivo,
            ]}
          >
            Relatórios
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>
        {abaAtiva === 'movimentacoes' && (
          <View style={styles.secaoBloco}>
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Nova Movimentação</Text>

              <View style={styles.tipoRow}>
                <TouchableOpacity
                  style={[
                    styles.tipoBotao,
                    tipoMov === 'ENTRADA' && styles.tipoEntradaAtivo,
                  ]}
                  onPress={() => alternarTipoMovimentacao('ENTRADA')}
                >
                  <Text style={styles.tipoBotaoTexto}>Entrada (Recebida)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.tipoBotao,
                    tipoMov === 'SAIDA' && styles.tipoSaidaAtivo,
                  ]}
                  onPress={() => alternarTipoMovimentacao('SAIDA')}
                >
                  <Text style={styles.tipoBotaoTexto}>Saída (Enviada)</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Valor (R$)</Text>
              <TextInput
                style={styles.input}
                value={valorMov}
                onChangeText={setValorMov}
                placeholder="Ex: 45.00"
                placeholderTextColor="#94A3B8"
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Descrição</Text>
              <TextInput
                style={styles.input}
                value={descricaoMov}
                onChangeText={setDescricaoMov}
                placeholder="Ex: Passagem de ônibus, lanche, freela..."
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>
                {tipoMov === 'SAIDA' ? 'ID Conta Destino' : 'ID Conta Origem'}
              </Text>
              <TextInput
                style={styles.input}
                value={contaDestinoMov}
                onChangeText={setContaDestinoMov}
                placeholder="Ex: 2"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
              />

              <Text style={styles.label}>Categoria</Text>
              <View style={styles.chipsWrap}>
                {categoriasFiltradas.map((cat) => {
                  const selecionada = cat.cd_categoria === categoriaSelecionada;
                  return (
                    <TouchableOpacity
                      key={cat.cd_categoria}
                      style={[styles.chip, selecionada && styles.chipSelecionado]}
                      onPress={() => setCategoriaSelecionada(cat.cd_categoria)}
                    >
                      <Text
                        style={[
                          styles.chipTexto,
                          selecionada && styles.chipTextoSelecionado,
                        ]}
                      >
                        {cat.nm_categoria}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.botaoPrimario}
                onPress={handleAdicionarMovimentacao}
              >
                <Text style={styles.botaoPrimarioTexto}>Salvar Movimentação</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Últimos Lançamentos</Text>
              {extratoUnificado.map((item) => (
                <View key={item.id} style={styles.itemLista}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemDescricao}>{item.descricao}</Text>
                    <Text style={styles.itemMeta}>
                      {item.categoria} • {item.data}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.itemValor,
                      item.tipo === 'ENTRADA'
                        ? styles.textoVerde
                        : styles.textoVermelho,
                    ]}
                  >
                    {item.tipo === 'ENTRADA' ? '+ ' : '- '}
                    {formatarMoeda(item.valor)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {abaAtiva === 'categorias' && (
          <View style={styles.secaoBloco}>
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Nova Categoria</Text>

              <Text style={styles.label}>Nome da Categoria</Text>
              <TextInput
                style={styles.input}
                value={nomeCategoria}
                onChangeText={setNomeCategoria}
                placeholder="Ex: Material Escolar, Cursos..."
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Tipo</Text>
              <View style={styles.tipoRow}>
                <TouchableOpacity
                  style={[
                    styles.tipoBotao,
                    tipoCategoria === 'ENTRADA' && styles.tipoEntradaAtivo,
                  ]}
                  onPress={() => setTipoCategoria('ENTRADA')}
                >
                  <Text style={styles.tipoBotaoTexto}>Entrada</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.tipoBotao,
                    tipoCategoria === 'SAIDA' && styles.tipoSaidaAtivo,
                  ]}
                  onPress={() => setTipoCategoria('SAIDA')}
                >
                  <Text style={styles.tipoBotaoTexto}>Saída</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.botaoPrimario}
                onPress={handleCriarCategoria}
              >
                <Text style={styles.botaoPrimarioTexto}>Adicionar Categoria</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Categorias Cadastradas</Text>
              {categorias.map((cat) => (
                <View key={cat.cd_categoria} style={styles.itemLista}>
                  <Text style={styles.itemDescricao}>{cat.nm_categoria}</Text>
                  <Text
                    style={[
                      styles.badgeTipo,
                      cat.tipo_categoria === 'ENTRADA'
                        ? styles.badgeEntrada
                        : styles.badgeSaida,
                    ]}
                  >
                    {cat.tipo_categoria}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {abaAtiva === 'relatorios' && (
          <View style={styles.secaoBloco}>
            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Relatório por Categoria</Text>
              {resumoPorCategoria.map((r) => (
                <View key={`${r.tipo}-${r.nome}`} style={styles.itemLista}>
                  <View>
                    <Text style={styles.itemDescricao}>{r.nome}</Text>
                    <Text style={styles.itemMeta}>
                      {r.tipo} • {r.quantidade} lançamento(s)
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.itemValor,
                      r.tipo === 'ENTRADA'
                        ? styles.textoVerde
                        : styles.textoVermelho,
                    ]}
                  >
                    {formatarMoeda(r.total)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitulo}>Extrato Detalhado</Text>
              <View style={styles.filtroRow}>
                {['TODAS', 'ENTRADA', 'SAIDA'].map((tipo) => (
                  <TouchableOpacity
                    key={tipo}
                    style={[
                      styles.filtroBotao,
                      filtroRelatorio === tipo && styles.filtroBotaoAtivo,
                    ]}
                    onPress={() => setFiltroRelatorio(tipo)}
                  >
                    <Text
                      style={[
                        styles.filtroTexto,
                        filtroRelatorio === tipo && styles.filtroTextoAtivo,
                      ]}
                    >
                      {tipo}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {extratoUnificado.map((item) => (
                <View key={`rel-${item.id}`} style={styles.itemLista}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemDescricao}>{item.descricao}</Text>
                    <Text style={styles.itemMeta}>
                      {item.categoria} • {item.data}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.itemValor,
                      item.tipo === 'ENTRADA'
                        ? styles.textoVerde
                        : styles.textoVermelho,
                    ]}
                  >
                    {item.tipo === 'ENTRADA' ? '+ ' : '- '}
                    {formatarMoeda(item.valor)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loginContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  loginCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#334155',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#1D4ED8',
    color: '#EFF6FF',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  loginTitulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  loginSubtitulo: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 18,
    lineHeight: 20,
  },
  dicaLogin: {
    marginTop: 14,
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerOla: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  headerConta: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  botaoSair: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  botaoSairTexto: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  resumoRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  resumoCard: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
  },
  cardSaldo: {
    backgroundColor: '#1D4ED8',
  },
  cardEntrada: {
    backgroundColor: '#14532D',
  },
  cardSaida: {
    backgroundColor: '#7F1D1D',
  },
  resumoLabel: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '600',
  },
  resumoValor: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabAtiva: {
    backgroundColor: '#2563EB',
  },
  tabTexto: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  tabTextoAtivo: {
    color: '#FFFFFF',
  },
  conteudo: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  secaoBloco: {
    gap: 14,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitulo: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  label: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  tipoRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  tipoBotao: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  tipoEntradaAtivo: {
    backgroundColor: '#15803D',
    borderColor: '#22C55E',
  },
  tipoSaidaAtivo: {
    backgroundColor: '#B91C1C',
    borderColor: '#EF4444',
  },
  tipoBotaoTexto: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  chipSelecionado: {
    backgroundColor: '#2563EB',
    borderColor: '#60A5FA',
  },
  chipTexto: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextoSelecionado: {
    color: '#FFFFFF',
  },
  botaoPrimario: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 16,
  },
  botaoPrimarioTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  itemLista: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    gap: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemDescricao: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  itemMeta: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  itemValor: {
    fontSize: 14,
    fontWeight: '700',
  },
  textoVerde: {
    color: '#4ADE80',
  },
  textoVermelho: {
    color: '#F87171',
  },
  badgeTipo: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  badgeEntrada: {
    backgroundColor: '#14532D',
    color: '#86EFAC',
  },
  badgeSaida: {
    backgroundColor: '#7F1D1D',
    color: '#FCA5A5',
  },
  filtroRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  filtroBotao: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  filtroBotaoAtivo: {
    backgroundColor: '#2563EB',
    borderColor: '#60A5FA',
  },
  filtroTexto: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  filtroTextoAtivo: {
    color: '#FFFFFF',
  },
});