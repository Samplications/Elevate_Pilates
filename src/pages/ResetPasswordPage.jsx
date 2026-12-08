import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Link as RouterLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "../utils/supabase/client";

// ---------- Styled components (matching your existing pages) ----------

const BackLink = styled(RouterLink)`
  color: var(--c-black);
  text-decoration: none;
  font-size: clamp(0.9rem, 2vw, 1rem);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  margin: 0 auto;
  width: fit-content;
  transition: opacity 0.3s;

  &:hover {
    opacity: 0.7;
    color: var(--c-accent);
  }

  &::before {
    content: "←";
    font-size: 1.2rem;
  }
`;

const PageDiv = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  flex-direction: row;
  overflow-x: hidden;
`;

const ContainerDiv = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  gap: 1em;
  width: 100%;
  max-width: 1200px;
  padding: clamp(1em, 3vw, 4em) clamp(1em, 3vw, 2em);
  box-sizing: border-box;
`;

const SectionTitle = styled.h1`
  color: #1d1d1da9;
  margin-top: 0.5em;
  margin-bottom: 0;
  text-align: center;
  font-size: clamp(2rem, 6vw, 4rem);
`;

const GridDiv = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  justify-content: center;
  align-content: center;
`;

const FAQOuterCard = styled.div`
  justify-self: center;
  background-color: var(--c-white);
  border-radius: clamp(25px, 5vw, 55px);
  padding: 0.5em;
  width: 100%;
  box-sizing: border-box;
`;

const CardInner = styled.div`
  border: 1px solid var(--c-secondary);
  background: var(--c-white);
  border-radius: clamp(25px, 5vw, 55px);
  padding: clamp(1em, 3vw, 2em);
  width: 100%;
  box-sizing: border-box;

  display: grid;
  grid-template-columns: 1fr;
  gap: 1em;
`;

const ElevateSpan = styled.span`
  font-family: var(--f-elevate);
  color: var(--c-secondary);
  font-weight: 500;
  font-size: clamp(2.5rem, 8vw, 6rem);
  margin: 0;
`;

const FormDiv = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1em;
`;

const Input = styled.input`
  padding: 0.75em;
  border: 1px solid var(--c-secondary);
  border-radius: 25px;
  font-size: clamp(0.9rem, 2vw, 1rem);
  background: var(--c-white);
  color: var(--c-black);
  font-family: inherit;
  width: 100%;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: var(--c-accent);
  }
`;

const SubmitBtn = styled.button`
  background-color: var(--c-secondary);
  color: var(--c-white);
  border: 2px solid var(--c-secondary);
  border-radius: 25px;
  padding: 0.75em 2em;
  font-size: clamp(1rem, 2vw, 1.2rem);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  margin-top: 0.5em;
  transition: all 0.3s;
  font-family: inherit;
  font-weight: 500;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:hover {
    background-color: var(--c-white);
    color: var(--c-black);
  }
`;

const ErrorMessage = styled.p`
  color: red;
  font-weight: bold;
  text-align: center;
  margin-top: 1em;
  font-size: clamp(0.9rem, 2vw, 1rem);
`;

const SuccessMessage = styled.p`
  color: green;
  font-weight: bold;
  text-align: center;
  margin-top: 1em;
  font-size: clamp(0.9rem, 2vw, 1rem);
`;

const InfoText = styled.p`
  text-align: center;
  font-size: clamp(1rem, 2.5vw, 1.4rem);
  color: var(--c-black);
  margin: 0;
`;

// ---------- Page ----------

const ResetPasswordPage = () => {
  const [phase, setPhase] = useState("checking");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const form = useRef(null);

  // When the user clicks the link in the reset email, Supabase (PKCE flow)
  // exchanges the code in the URL for a session and logs the user in.
  // We just wait for that session to appear.
  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const { data } = await supabase.auth.getSession();

      if (cancelled) return;

      if (data.session) {
        setPhase("ready");
        return;
      }

      // Wait for the recovery session to arrive
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
          setPhase("ready");
        }
      });

      // If nothing arrives shortly, show the invalid state
      const timeout = setTimeout(() => {
        setPhase((p) => (p === "ready" ? p : "invalid"));
        subscription.unsubscribe();
      }, 3000);

      return () => {
        subscription.unsubscribe();
        clearTimeout(timeout);
      };
    };

    check();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const password = e.currentTarget.password.value;
    const confirmPassword = e.currentTarget.confirm_password.value;

    if (password.length < 6) {
      setError("Das Passwort muss mindestens 6 Zeichen lang sein.");
      setIsSubmitting(false);
      return;
    }
    if (password !== confirmPassword) {
      setError("Die Passwörter stimmen nicht überein.");
      setIsSubmitting(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      form.current?.reset();
      setPhase("done");
    } catch (err) {
      console.error("password update error:", err);
      setError(
        "Beim Aktualisieren des Passworts ist ein Fehler aufgetreten. Bitte fordere einen neuen Link an.",
      );
    }

    setIsSubmitting(false);
  };

  return (
    <>
      <Helmet>
        <title>Passwort zurücksetzen | Elevate Pilates Darmstadt</title>
        <meta
          name="description"
          content="Setze dein Passwort für dein Konto bei Elevate Pilates Darmstadt zurück."
        />
        <link rel="canonical" href="https://elevate-pilates.de/passwort-zuruecksetzen" />
        <html lang="de" />
      </Helmet>

      <PageDiv>
        <ContainerDiv>
          <SectionTitle>
            Neues Passwort <ElevateSpan>setzen</ElevateSpan>
          </SectionTitle>
          <GridDiv>
            <FAQOuterCard>
              <CardInner>
                {phase === "checking" && <InfoText>Einen Moment…</InfoText>}

                {phase === "ready" && (
                  <FormDiv ref={form} onSubmit={handleSubmit}>
                    <InfoText>Gib dein neues Passwort ein.</InfoText>
                    <Input
                      type="password"
                      name="password"
                      placeholder="Neues Passwort"
                      required
                      autoComplete="new-password"
                    />
                    <Input
                      type="password"
                      name="confirm_password"
                      placeholder="Passwort bestätigen"
                      required
                      autoComplete="new-password"
                    />
                    <SubmitBtn type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Speichern..." : "Passwort speichern"}
                    </SubmitBtn>
                    {error && <ErrorMessage>{error}</ErrorMessage>}
                  </FormDiv>
                )}

                {phase === "done" && (
                  <>
                    <SuccessMessage>
                      Dein Passwort wurde erfolgreich geändert!
                    </SuccessMessage>
                    <BackLink to="/konto">Zurück zum Login</BackLink>
                  </>
                )}

                {phase === "invalid" && (
                  <>
                    <InfoText>
                      Dieser Link ist ungültig oder abgelaufen. Bitte fordere
                      über die Login-Seite einen neuen Link zum Zurücksetzen an.
                    </InfoText>
                    {/* <BackLink to="/konto">Zurück zum Login</BackLink> */}
                  </>
                )}
              </CardInner>
            </FAQOuterCard>
          </GridDiv>
          <BackLink to="/">Zurück zur Homepage</BackLink>
        </ContainerDiv>
      </PageDiv>
    </>
  );
};

export default ResetPasswordPage;