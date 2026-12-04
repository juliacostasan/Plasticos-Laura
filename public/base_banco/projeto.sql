-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 25/11/2026 às 23:08
-- Versão do servidor: 10.11.16-MariaDB
-- Versão do PHP: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `projeto`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `atendimento_tecnico`
--

CREATE TABLE `atendimento_tecnico` (
  `id` int(11) NOT NULL,
  `cadastro_id` int(11) NOT NULL,
  `assunto` varchar(150) NOT NULL,
  `descricao` varchar(500) NOT NULL,
  `status` varchar(50) DEFAULT 'Pendente'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `atendimento_tecnico`
--

INSERT INTO `atendimento_tecnico` (`id`, `cadastro_id`, `assunto`, `descricao`, `status`) VALUES
(1, 2, 'Ajuste de quantidade de Plástico', 'Necessito trocar a a quantidade de plasticos que eu enconmedei', 'Em Andamento'),
(2, 2, 'Ajuste de quantidade de Plástico', 'ajuste', 'Aberto');

-- --------------------------------------------------------

--
-- Estrutura para tabela `cadastro`
--

CREATE TABLE `cadastro` (
  `id` int(11) NOT NULL,
  `nome` varchar(150) NOT NULL,
  `telefone` varchar(20) NOT NULL,
  `cnpj` varchar(18) NOT NULL,
  `email` varchar(150) NOT NULL,
  `senha` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `cadastro`
--

INSERT INTO `cadastro` (`id`, `nome`, `telefone`, `cnpj`, `email`, `senha`) VALUES
(2, 'Usuário Exemplo', '(11) 90000-0000', '00.000.000/0001-00', 'exemplo@exemplo.com', 'pbkdf2:sha256:1000000$TaEds8D15LyeAFBA$1999c3536a654566a1cea1421c2099f73e7d233807165ecaba361f6c50f6ac3a');

-- --------------------------------------------------------

--
-- Estrutura para tabela `feedback`
--

CREATE TABLE `feedback` (
  `id` int(11) NOT NULL,
  `cadastro_id` int(11) NOT NULL,
  `nota` int(11) NOT NULL,
  `comentario` varchar(500) DEFAULT NULL,
  `data_feedback` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Despejando dados para a tabela `feedback`
--

INSERT INTO `feedback` (`id`, `cadastro_id`, `nota`, `comentario`, `data_feedback`) VALUES
(1, 2, 5, 'ÒTIMO', '2026-11-24 20:24:26'),
(2, 2, 4, 'Produto de alta qualidade, foi entregue no prazo determinado', '2026-11-25 18:58:00');

-- --------------------------------------------------------

--
-- Estrutura para tabela `indicadores_sustentabilidade`
--

CREATE TABLE `indicadores_sustentabilidade` (
  `id` int(11) NOT NULL,
  `projeto_id` int(11) NOT NULL,
  `material_reaproveitado` varchar(150) NOT NULL,
  `quantidade_kg` decimal(10,2) NOT NULL,
  `data_registro` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `atendimento_tecnico`
--
ALTER TABLE `atendimento_tecnico`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cadastro_id` (`cadastro_id`);

--
-- Índices de tabela `cadastro`
--
ALTER TABLE `cadastro`
  ADD PRIMARY KEY (`id`);

--
-- Índices de tabela `feedback`
--
ALTER TABLE `feedback`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cadastro_id` (`cadastro_id`);

--
-- Índices de tabela `indicadores_sustentabilidade`
--
ALTER TABLE `indicadores_sustentabilidade`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `atendimento_tecnico`
--
ALTER TABLE `atendimento_tecnico`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `cadastro`
--
ALTER TABLE `cadastro`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `feedback`
--
ALTER TABLE `feedback`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de tabela `indicadores_sustentabilidade`
--
ALTER TABLE `indicadores_sustentabilidade`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `atendimento_tecnico`
--
ALTER TABLE `atendimento_tecnico`
  ADD CONSTRAINT `atendimento_tecnico_ibfk_1` FOREIGN KEY (`cadastro_id`) REFERENCES `cadastro` (`id`);

--
-- Restrições para tabelas `feedback`
--
ALTER TABLE `feedback`
  ADD CONSTRAINT `feedback_ibfk_1` FOREIGN KEY (`cadastro_id`) REFERENCES `cadastro` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
