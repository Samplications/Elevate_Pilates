import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Link as RouterLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";

const PageDiv = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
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

const OuterCard = styled.div`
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
  text-align: center;
`;

const ElevateSpan = styled.span`
  font-family: var(--f-elevate);
  color: var(--c-secondary);
  font-weight: 500;
  font-size: clamp(2.5rem, 8vw, 6rem);
  margin: 0;
`;

const MessageText = styled.p`
  text-align: center;
  font-size: clamp(1rem, 2.5vw, 1.4rem);
  color: var(--c-black);
  margin: 0;
`;

const BookLink = styled(RouterLink)`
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
  margin: 0 auto;
  transition: all 0.3s;
  font-family: inherit;
  font-weight: 500;
  text-decoration: none;
  width: fit-content;

  &:hover {
    background-color: var(--c-white);
    color: var(--c-black);
  }
`;

const SignupSuccessPage = () => {

    // Supabase appends error params to the URL when the confirmation
  // link is invalid or has expired, e.g.
  // /willkommen#error=access_denied&error_code=otp_expired&error_description=...
  const [linkExpired, setLinkExpired] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(
      window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.search,
    );
    if (hash.get("error") === "access_denied") {
      setLinkExpired(true);
      // Clean the error params out of the URL
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  return (
    <>
      <Helmet>
        <title>Anmeldung erfolgreich | Elevate Pilates Darmstadt</title>
        <meta
          name="description"
          content="Dein Konto bei Elevate Pilates Darmstadt ist jetzt verifiziert. Buche jetzt deinen ersten Kurs."
        />
        <link rel="canonical" href="https://elevate-pilates.de/anmeldung-erfolgreich" />
        <html lang="de" />
      </Helmet>

      <PageDiv>
        <ContainerDiv>
          <SectionTitle>
            <ElevateSpan>{linkExpired ? "Oops!" : "Willkommen!"}</ElevateSpan>
          </SectionTitle>
          <GridDiv>
            <OuterCard>
              <CardInner>
                {linkExpired ? (
                    <>                    
                    <MessageText>
                        Dieser link ist bereits abgelaufen. Verwende deine Login-Daten, um dich anzumelden oder registriere dich erneut.
                </MessageText>
                <BookLink to="/account">klicke hier</BookLink>
                </>

                  ) : (
                 <>
                    <MessageText>
                    Vielen Dank für deine Anmeldung! Dein Konto ist jetzt
                    verifiziert und du bist eingeloggt.
                    </MessageText>
                    <MessageText>
                    Um einen Kurs zu buchen,{" "}
                    {/* <RouterLink to="/kurse-buchen">klicke hier</RouterLink>. */}
                    </MessageText>
                    <BookLink to="/kurse-buchen">klicke hier</BookLink>
                </>
                )}
              </CardInner>
            </OuterCard>
          </GridDiv>
        </ContainerDiv>
      </PageDiv>
    </>
  );
};

export default SignupSuccessPage;