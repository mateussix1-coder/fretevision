# LGPD

## Dados tratados

- Dados de usuarios: nome, email, hash de senha e papel.
- Dados de empresas/clientes: nome, documento e codigo.
- Arquivos de auditoria enviados pelo usuario.
- Resultados por CTE, valores em centavos e logs de acao.

## Finalidade

Processar auditorias de frete, identificar divergencias financeiras e manter historico operacional por tenant.

## Seguranca

- Hash de senha.
- JWT.
- Isolamento por tenant.
- Upload validado por tipo e tamanho.
- Logs de acao.
- Storage segregado por tenant e auditoria.

## Retencao

A politica de retencao deve ser definida em contrato com cada cliente. O sistema esta preparado para separar uploads e exports por tenant.

## Observacao juridica

Este documento e tecnico e nao substitui revisao juridica profissional para contratos, politicas de privacidade e termos de uso.
