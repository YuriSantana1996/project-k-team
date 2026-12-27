"use client";

import { useActionState, useEffect, useRef } from "react";
import { signIn } from "@/actions/auth";
import Button from "@/components/ui/Button/Button";
import PasswordField from "@/components/ui/PasswordField/PasswordField";
import TextField from "@/components/ui/TextField/TextField";
import styles from "./LoginForm.module.css";

const initialState = {};

export default function LoginForm({ next }) {
  // useActionState guarda a resposta da action (erros e e-mail digitado)
  // e diz se o envio está em andamento (pending).
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const alertRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // Os campos ficam desabilitados durante o envio e perdem o cursor. Quando a
  // resposta traz erro, ele volta para o campo a corrigir. Cada resposta é um
  // objeto novo, então errar duas vezes seguidas também passa por aqui.
  useEffect(() => {
    if (state.error) {
      // No celular, o aviso poderia ficar escondido abaixo da foto.
      alertRef.current?.scrollIntoView({ block: "start" });
      const field = state.email?.trim() ? passwordRef : emailRef;
      field.current?.focus({ preventScroll: true });
    } else if (state.fieldErrors) {
      (state.fieldErrors.email ? emailRef : passwordRef).current?.focus();
    }
  }, [state]);

  return (
    // noValidate: as mensagens vêm do servidor, sempre no mesmo formato e em português.
    <form action={formAction} className={styles.form} noValidate>
      {state.error && (
        <div ref={alertRef} role="alert" className={styles.alert}>
          {state.error}
        </div>
      )}

      <input type="hidden" name="next" value={next} />

      <TextField
        ref={emailRef}
        disabled={pending}
        label="E-mail"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="username"
        placeholder="Ex: ana@exemplo.com"
        defaultValue={state.email ?? ""}
        error={state.fieldErrors?.email?.[0]}
      />

      <PasswordField
        ref={passwordRef}
        disabled={pending}
        label="Senha"
        name="password"
        placeholder="Digite sua senha"
        error={state.fieldErrors?.password?.[0]}
      />

      <Button type="submit" block loading={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
