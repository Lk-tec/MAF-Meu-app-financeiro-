-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 28/11/2026 às 01:23
-- Versão do servidor: 10.4.32-MariaDB
-- Versão do PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `meu_app_financeiro`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `categorias`
--

CREATE TABLE `categorias` (
  `cd_categoria` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `nm_categoria` varchar(100) NOT NULL,
  `tipo_categoria` enum('ENTRADA','SAIDA') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `contas`
--

CREATE TABLE `contas` (
  `cd_conta` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `saldo_conta` decimal(10,2) DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `contas`
--

INSERT INTO `contas` (`cd_conta`, `id_usuario`, `saldo_conta`) VALUES
(1, 1, 895.00);

-- --------------------------------------------------------

--
-- Estrutura para tabela `transferencias_enviadas`
--

CREATE TABLE `transferencias_enviadas` (
  `cd_transferencia_envio` int(11) NOT NULL,
  `id_conta` int(11) NOT NULL,
  `id_conta_destino` int(11) DEFAULT NULL,
  `id_categoria` int(11) DEFAULT NULL,
  `vl_transferencia_envio` decimal(10,2) NOT NULL,
  `descricao_transferencia_envio` varchar(255) NOT NULL,
  `data_hora_envio` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `transferencias_enviadas`
--

INSERT INTO `transferencias_enviadas` (`cd_transferencia_envio`, `id_conta`, `id_conta_destino`, `id_categoria`, `vl_transferencia_envio`, `descricao_transferencia_envio`, `data_hora_envio`) VALUES
(1, 1, NULL, NULL, 400.00, 'comida', '2026-11-27 23:40:46');

-- --------------------------------------------------------

--
-- Estrutura para tabela `transferencias_recebidas`
--

CREATE TABLE `transferencias_recebidas` (
  `cd_transferencia_recibo` int(11) NOT NULL,
  `id_conta_destino` int(11) NOT NULL,
  `id_conta` int(11) DEFAULT NULL,
  `id_categoria` int(11) DEFAULT NULL,
  `vl_transferencia_recibo` decimal(10,2) NOT NULL,
  `descricao_transferencia_recibo` varchar(255) NOT NULL,
  `data_hora_recibo` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `transferencias_recebidas`
--

INSERT INTO `transferencias_recebidas` (`cd_transferencia_recibo`, `id_conta_destino`, `id_conta`, `id_categoria`, `vl_transferencia_recibo`, `descricao_transferencia_recibo`, `data_hora_recibo`) VALUES
(1, 1, NULL, NULL, 45.00, 'passagem', '2026-11-27 23:37:38');

-- --------------------------------------------------------

--
-- Estrutura para tabela `usuarios`
--

CREATE TABLE `usuarios` (
  `cd_usuario` int(11) NOT NULL,
  `nm_usuario` varchar(100) NOT NULL,
  `email_usuario` varchar(150) NOT NULL,
  `senha_usuario` varchar(255) NOT NULL,
  `dt_conta_usuario` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `usuarios`
--

INSERT INTO `usuarios` (`cd_usuario`, `nm_usuario`, `email_usuario`, `senha_usuario`, `dt_conta_usuario`) VALUES
(1, 'Aluno Teste', 'aluno@etec.sp.gov.br', '$2y$10$Rsl5KM3Qqa2bAsIo0dZqTemus/qgPnKRJVX3AbxlJmES/guwDQRPG', '2026-11-27 23:27:16');

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`cd_categoria`),
  ADD KEY `id_usuario` (`id_usuario`);

--
-- Índices de tabela `contas`
--
ALTER TABLE `contas`
  ADD PRIMARY KEY (`cd_conta`),
  ADD KEY `fk_usuario_conta` (`id_usuario`);

--
-- Índices de tabela `transferencias_enviadas`
--
ALTER TABLE `transferencias_enviadas`
  ADD PRIMARY KEY (`cd_transferencia_envio`),
  ADD KEY `id_conta` (`id_conta`),
  ADD KEY `id_conta_destino` (`id_conta_destino`),
  ADD KEY `id_categoria` (`id_categoria`);

--
-- Índices de tabela `transferencias_recebidas`
--
ALTER TABLE `transferencias_recebidas`
  ADD PRIMARY KEY (`cd_transferencia_recibo`),
  ADD KEY `id_conta_destino` (`id_conta_destino`),
  ADD KEY `id_conta` (`id_conta`),
  ADD KEY `id_categoria` (`id_categoria`);

--
-- Índices de tabela `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`cd_usuario`),
  ADD UNIQUE KEY `email_usuario` (`email_usuario`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `categorias`
--
ALTER TABLE `categorias`
  MODIFY `cd_categoria` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `contas`
--
ALTER TABLE `contas`
  MODIFY `cd_conta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `transferencias_enviadas`
--
ALTER TABLE `transferencias_enviadas`
  MODIFY `cd_transferencia_envio` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `transferencias_recebidas`
--
ALTER TABLE `transferencias_recebidas`
  MODIFY `cd_transferencia_recibo` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de tabela `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `cd_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `categorias`
--
ALTER TABLE `categorias`
  ADD CONSTRAINT `categorias_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`cd_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `contas`
--
ALTER TABLE `contas`
  ADD CONSTRAINT `fk_usuario_conta` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`cd_usuario`) ON DELETE CASCADE;

--
-- Restrições para tabelas `transferencias_enviadas`
--
ALTER TABLE `transferencias_enviadas`
  ADD CONSTRAINT `transferencias_enviadas_ibfk_1` FOREIGN KEY (`id_conta`) REFERENCES `contas` (`cd_conta`) ON DELETE CASCADE,
  ADD CONSTRAINT `transferencias_enviadas_ibfk_2` FOREIGN KEY (`id_conta_destino`) REFERENCES `contas` (`cd_conta`) ON DELETE SET NULL,
  ADD CONSTRAINT `transferencias_enviadas_ibfk_3` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`cd_categoria`) ON DELETE SET NULL;

--
-- Restrições para tabelas `transferencias_recebidas`
--
ALTER TABLE `transferencias_recebidas`
  ADD CONSTRAINT `transferencias_recebidas_ibfk_1` FOREIGN KEY (`id_conta_destino`) REFERENCES `contas` (`cd_conta`) ON DELETE CASCADE,
  ADD CONSTRAINT `transferencias_recebidas_ibfk_2` FOREIGN KEY (`id_conta`) REFERENCES `contas` (`cd_conta`) ON DELETE SET NULL,
  ADD CONSTRAINT `transferencias_recebidas_ibfk_3` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`cd_categoria`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
