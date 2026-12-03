<?php

require_once "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

$email = $dados["email_usuario"] ?? "";
$senha = $dados["senha_usuario"] ?? "";

if (empty($email) || empty($senha)) {
    http_response_code(400);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Preencha todos os campos."
    ]);

    exit;
}

$sql = "SELECT * FROM usuarios WHERE email_usuario = ?";

$consulta = $conexao->prepare($sql);
$consulta->execute([$email]);

$usuario = $consulta->fetch(PDO::FETCH_ASSOC);

if (!$usuario || !password_verify($senha, $usuario["senha_usuario"])) {

    http_response_code(401);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "E-mail ou senha incorretos."
    ]);

    exit;
}

$sql = "SELECT * FROM contas WHERE id_usuario = ?";

$consulta = $conexao->prepare($sql);
$consulta->execute([$usuario["cd_usuario"]]);

$conta = $consulta->fetch(PDO::FETCH_ASSOC);

if (!$conta) {
    http_response_code(404);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Conta financeira não encontrada."
    ]);

    exit;
}

echo json_encode([
    "sucesso" => true,

    "usuario" => [
        "cd_usuario" => $usuario["cd_usuario"],
        "nm_usuario" => $usuario["nm_usuario"],
        "email_usuario" => $usuario["email_usuario"]
    ],

    "conta" => [
        "cd_conta" => $conta["cd_conta"],
        "saldo_conta" => $conta["saldo_conta"]
    ]
]);