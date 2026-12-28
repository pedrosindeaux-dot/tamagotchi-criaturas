CREATE TABLE contas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  sal TEXT NOT NULL,
  senha TEXT NOT NULL,              -- resumo da prova que o aparelho calcula; a senha nunca chega aqui
  codigo TEXT NOT NULL,             -- resumo do código de recuperação
  testes INTEGER NOT NULL DEFAULT 0, -- 1 libera os códigos de teste (/level3, /floresta)
  criada INTEGER NOT NULL,
  jogo TEXT,
  versao INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE sessoes (
  id TEXT PRIMARY KEY,              -- resumo do cookie
  conta TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE,
  vence INTEGER NOT NULL
);
CREATE INDEX sessoes_conta ON sessoes(conta);
CREATE INDEX sessoes_vence ON sessoes(vence);
CREATE TABLE tentativas (
  chave TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  vence INTEGER NOT NULL
);
CREATE INDEX tentativas_vence ON tentativas(vence);
