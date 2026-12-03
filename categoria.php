<?php

require_once "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

$idUsuario = $dados["id_usuario"] ?? 0;
$nome = trim($dados["nm_categoria"] ?? "");
$tipo = $dados["tipo_categoria"] ?? "";

if (
    !$idUsuario ||
    $nome == "" ||
    !in_array($tipo, ["ENTRADA", "SAIDA"])
) {
    http_response_code(400);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Preencha os dados corretamente."
    ]);

    exit;
}

$sql = "INSERT INTO categorias
        (id_usuario, nm_categoria, tipo_categoria)
        VALUES (?, ?, ?)";

$consulta = $conexao->prepare($sql);

$consulta->execute([
    $idUsuario,
    $nome,
    $tipo
]);

echo json_encode([
    "sucesso" => true,
    "mensagem" => "Categoria cadastrada!"
]);
