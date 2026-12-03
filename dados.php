<?php

require_once "conexao.php";

$idUsuario = $_GET["id_usuario"] ?? 0;

$sql = "SELECT cd_conta, saldo_conta
        FROM contas
        WHERE id_usuario = ?";

$consulta = $conexao->prepare($sql);
$consulta->execute([$idUsuario]);

$conta = $consulta->fetch(PDO::FETCH_ASSOC);

if (!$conta) {
    http_response_code(404);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Conta não encontrada."
    ]);

    exit;
}

$idConta = $conta["cd_conta"];

$sql = "SELECT cd_categoria, nm_categoria, tipo_categoria
        FROM categorias
        WHERE id_usuario = ?";

$consulta = $conexao->prepare($sql);
$consulta->execute([$idUsuario]);

$categorias = $consulta->fetchAll(PDO::FETCH_ASSOC);

$sql = "SELECT r.*, c.nm_categoria
        FROM transferencias_recebidas r
        LEFT JOIN categorias c
        ON r.id_categoria = c.cd_categoria
        WHERE r.id_conta_destino = ?
        ORDER BY r.data_hora_recibo DESC";

$consulta = $conexao->prepare($sql);
$consulta->execute([$idConta]);

$recebidas = $consulta->fetchAll(PDO::FETCH_ASSOC);

$sql = "SELECT e.*, c.nm_categoria
        FROM transferencias_enviadas e
        LEFT JOIN categorias c
        ON e.id_categoria = c.cd_categoria
        WHERE e.id_conta = ?
        ORDER BY e.data_hora_envio DESC";

$consulta = $conexao->prepare($sql);
$consulta->execute([$idConta]);

$enviadas = $consulta->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    "sucesso" => true,
    "conta" => $conta,
    "categorias" => $categorias,
    "recebidas" => $recebidas,
    "enviadas" => $enviadas
]);

