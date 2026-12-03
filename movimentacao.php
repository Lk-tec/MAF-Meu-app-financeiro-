
<?php

require_once "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

$tipo = $dados["tipo"] ?? "";
$idConta = $dados["id_conta"] ?? 0;
$idCategoria = $dados["id_categoria"] ?? null;
$valor = $dados["valor"] ?? 0;
$descricao = trim($dados["descricao"] ?? "");

if (
    !in_array($tipo, ["ENTRADA", "SAIDA"]) ||
    !$idConta ||
    !is_numeric($valor) ||
    $valor <= 0 ||
    $descricao == ""
) {
    http_response_code(400);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Dados inválidos."
    ]);

    exit;
}

try {

    $conexao->beginTransaction();

    // Verifica se a conta existe
    $sql = "SELECT cd_conta FROM contas WHERE cd_conta = ?";

    $consulta = $conexao->prepare($sql);
    $consulta->execute([$idConta]);

    if (!$consulta->fetch()) {
        throw new Exception("Conta não encontrada.");
    }

    // Verifica a categoria
    if ($idCategoria !== null) {

        $sql = "SELECT cd_categoria
                FROM categorias
                WHERE cd_categoria = ?
                AND id_usuario = (
                    SELECT id_usuario FROM contas
                    WHERE cd_conta = ?
                )
                AND tipo_categoria = ?";

        $consulta = $conexao->prepare($sql);
        $consulta->execute([$idCategoria, $idConta, $tipo]);

        if (!$consulta->fetch()) {
            throw new Exception("Categoria inválida.");
        }
    }

    if ($tipo == "ENTRADA") {

        $sql = "INSERT INTO transferencias_recebidas
                (id_conta_destino, id_conta, id_categoria,
                vl_transferencia_recibo, descricao_transferencia_recibo)
                VALUES (?, NULL, ?, ?, ?)";

        $consulta = $conexao->prepare($sql);

        $consulta->execute([
            $idConta,
            $idCategoria,
            $valor,
            $descricao
        ]);

        $sql = "UPDATE contas
                SET saldo_conta = saldo_conta + ?
                WHERE cd_conta = ?";

    } else {

        $sql = "INSERT INTO transferencias_enviadas
                (id_conta, id_conta_destino, id_categoria,
                vl_transferencia_envio, descricao_transferencia_envio)
                VALUES (?, NULL, ?, ?, ?)";

        $consulta = $conexao->prepare($sql);

        $consulta->execute([
            $idConta,
            $idCategoria,
            $valor,
            $descricao
        ]);

        $sql = "UPDATE contas
                SET saldo_conta = saldo_conta - ?
                WHERE cd_conta = ?";
    }

    $consulta = $conexao->prepare($sql);
    $consulta->execute([$valor, $idConta]);

    $conexao->commit();

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Movimentação registrada!"
    ]);

} catch (Exception $erro) {

    $conexao->rollBack();

    http_response_code(400);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => $erro->getMessage()
    ]);
}
