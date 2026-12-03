<?php

require_once "conexao.php";

$nome = "Aluno Teste";
$email = "aluno@etec.sp.gov.br";
$senha = password_hash("123456", PASSWORD_DEFAULT);

$sql = "INSERT INTO usuarios
        (nm_usuario, email_usuario, senha_usuario)
        VALUES (?, ?, ?)";

$consulta = $conexao->prepare($sql);

$consulta->execute([$nome, $email, $senha]);

$idUsuario = $conexao->lastInsertId();

$sql = "INSERT INTO contas (id_usuario, saldo_conta)
        VALUES (?, 1250.00)";

$consulta = $conexao->prepare($sql);
$consulta->execute([$idUsuario]);

echo "Usuario criado com sucesso!";