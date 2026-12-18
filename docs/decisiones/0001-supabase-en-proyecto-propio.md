# 0001 · Supabase en un proyecto propio

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
El panel necesita base de datos relacional, acceso de usuarios y almacenamiento de ficheros. Start ya tiene un proyecto de Supabase para el Start Camp.

## Decisión
El back del panel va en Supabase, en un proyecto dedicado. No se comparte proyecto ni credenciales con el Start Camp.

## Consecuencias
- Cuentas, políticas y datos del panel quedan aislados de otras aplicaciones.
- Hay que crear y mantener un proyecto más.
- Pendiente: elegir en qué organización de Supabase se crea.
