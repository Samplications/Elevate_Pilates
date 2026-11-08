import React from "react";
import { Helmet } from "react-helmet-async";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../utils/supabase/client";
import styled from "styled-components";

// Wrap this page in your router with the RequireAdmin guard:
//
//   <Route
//     path="/mitglieder"
//     element={
//       <RequireAdmin>
//         <MembersPage />
//       </RequireAdmin>
//     }
//   />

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

const ElevateSpan = styled.span`
  font-family: var(--f-elevate);
  color: var(--c-secondary);
  font-weight: 500;
  font-size: clamp(2.5rem, 8vw, 6rem);
  margin: 0;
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

  display: flex;
  flex-direction: column;
  gap: 1em;
`;

const MemberRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 1em;
  padding: 0.3em 0;
`;

const MemberInfo = styled.div`
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const MemberName = styled.span`
  font-weight: bold;
  font-size: clamp(0.95rem, 2vw, 1.1rem);
`;

const MemberEmail = styled.span`
  color: var(--c-grey);
  font-size: clamp(0.8rem, 1.5vw, 0.9rem);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MembershipSelect = styled.select`
  padding: 0.5em 0.75em;
  border: 1px solid var(--c-secondary);
  border-radius: 16px;
  background: var(--c-white);
  color: var(--c-black);
  font-family: inherit;
  font-size: clamp(0.9rem, 2vw, 1rem);
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: var(--c-accent);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Separator = styled.div`
  height: 1px;
  background: #ccc;
  margin: 0.25rem 0;
`;

const EmptyMessage = styled.p`
  color: var(--c-grey);
  font-style: italic;
  margin: 0;
`;

const ErrorText = styled.p`
  color: red;
  font-weight: bold;
  text-align: center;
  margin: 0;
`;

// Dropdown value <-> database value mapping.
// "" represents NULL in the database; the other values must match
// exactly what your membership_type column contains.
const MEMBERSHIP_OPTIONS = [
  { value: "", label: "Kein Abo" },
  { value: "card_10", label: "10er Karte" },
  { value: "monthly", label: "Monatsabo" },
];

const MembersPage = () => {
  const queryClient = useQueryClient();

  // Load all members (requires the admin select policy on Members)
  const {
    data: members,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["all-members"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("Members")
        .select("id, first_name, last_name, email, membership_type, role")
        .order("last_name", { ascending: true })
        .order("first_name", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
  });

  // Update a member's membership_type. Optimistic: the dropdown reflects
  // the change immediately and rolls back if the request fails.
  const {
    mutate: updateMembership,
    isPending,
    variables: pendingVars,
    error: updateError,
  } = useMutation({
    mutationFn: async ({ id, membership_type }) => {
      const { error } = await supabase
        .from("Members")
        .update({ membership_type })
        .eq("id", id);
      if (error) throw error;
    },
    onMutate: async ({ id, membership_type }) => {
      await queryClient.cancelQueries({ queryKey: ["all-members"] });
      const previous = queryClient.getQueryData(["all-members"]);
      queryClient.setQueryData(["all-members"], (old) =>
        (old ?? []).map((m) =>
          m.id === id ? { ...m, membership_type } : m,
        ),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(["all-members"], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["all-members"] });
    },
  });

  const handleChange = (member, value) => {
    updateMembership({
      id: member.id,
      membership_type: value === "" ? null : value, // "" -> NULL
    });
  };

  if (isLoading) {
    return (
      <PageDiv>
        <ContainerDiv>
          <p>Loading...</p>
        </ContainerDiv>
      </PageDiv>
    );
  }

  if (error) {
    return (
      <PageDiv>
        <ContainerDiv>
          <ErrorText>
            Fehler beim Laden der Mitglieder: {error.message}
          </ErrorText>
        </ContainerDiv>
      </PageDiv>
    );
  }

  return (
    <>
      <Helmet>
        <title>Mitglieder | Elevate Pilates Darmstadt</title>
        <meta
          name="description"
          content="Verwaltung der Mitgliedschaften und Mitglieder."
        />
        <link rel="canonical" href="https://elevate-pilates.de/mitglieder" />
        <html lang="de" />
      </Helmet>

      <PageDiv>
        <ContainerDiv>
          <SectionTitle>
            Mitglieder
          </SectionTitle>

          <FAQOuterCard>
            <CardInner>
              {members && members.length > 0 ? (
                members.map((member, index) => (
                  <React.Fragment key={member.id}>
                    <MemberRow>
                      <MemberInfo>
                        <MemberName>
                          {member.first_name} {member.last_name}
                          {member.role === "admin" && " (Admin)"}
                        </MemberName>
                        <MemberEmail>{member.email}</MemberEmail>
                      </MemberInfo>
                      <MembershipSelect
                        value={member.membership_type ?? ""}
                        disabled={isPending && pendingVars?.id === member.id}
                        onChange={(e) => handleChange(member, e.target.value)}
                      >
                        {MEMBERSHIP_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </MembershipSelect>
                    </MemberRow>
                    {index < members.length - 1 && <Separator />}
                  </React.Fragment>
                ))
              ) : (
                <EmptyMessage>Keine Mitglieder gefunden.</EmptyMessage>
              )}

              {updateError && (
                <ErrorText>
                  Änderung fehlgeschlagen: {updateError.message}
                </ErrorText>
              )}
            </CardInner>
          </FAQOuterCard>
        </ContainerDiv>
      </PageDiv>
    </>
  );
};

export default MembersPage;